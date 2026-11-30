import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'
import { waitForDebate } from './chart-driver'

const employment = '/debate/c1c53be8-ebb9-4b50-a5b7-a31990543d00'
const housing = '/debate/5f9e7791-84a5-48b4-8830-f4f262b46fff'
const ai = '/debate/b198af96-8175-427b-98f4-cfc4d14c28ea'

const transcript = (page: Page) => page.locator('#BlockCard0 .BlockContent').first()
const menu = (page: Page) => page.locator('main ul').first()
const selector = (page: Page) => page.locator('main button').first()
const language = (page: Page) => page.locator('main input[type=checkbox]')

test('the debate selector stays open while it or its options have focus', async ({ page }) => {
  await page.goto(employment)
  await waitForDebate(page)
  await expect(transcript(page)).toContainText('Thank you, Chairperson.')
  await expect(menu(page)).toBeHidden()

  await page.keyboard.press('Tab')
  await expect(selector(page)).toBeFocused()
  await expect(menu(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await selector(page).click()
  await page.keyboard.press('Escape')
  await expect(menu(page)).toBeVisible()

  await page.getByRole('heading', { level: 1 }).click()
  await expect(menu(page)).toBeHidden()
  await selector(page).click()
  await page.keyboard.press('Tab')
  await expect(menu(page)).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(menu(page).locator('a').nth(0)).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Escape')
  await expect(menu(page).locator('a').nth(0)).toBeFocused()

  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(housing)
  await expect(transcript(page)).toContainText('Okay, is everybody ready?')
  await expect(menu(page)).toBeHidden()

  // Selecting the current contest leaves the link focused without pushing history.
  await selector(page).click()
  const current = menu(page).locator('a').nth(1)
  await current.click()
  await expect(current).toBeFocused()
  await expect(menu(page)).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(employment)
})

test('RAW persists on client navigation, through history, and when re-entering from the article', async ({ page }) => {
  await page.route('https://www.youtube.com/**', route => route.abort())
  await page.goto('/')
  const demo = page.getByRole('link', { name: /Try Conch Demo/i })
  await demo.click()
  await expect(page).toHaveURL(employment)
  await expect(language(page)).toBeChecked()
  await language(page).uncheck()
  await expect(transcript(page)).toContainText('谢谢主席。')
  await expect(selector(page)).toContainText('高考后填志愿')

  await selector(page).click()
  await menu(page).locator('a').nth(2).click()
  await expect(page).toHaveURL(ai)
  await expect(language(page)).not.toBeChecked()
  await expect(transcript(page)).toContainText('I move that this house believes')
  await page.goBack()
  await expect(transcript(page)).toContainText('谢谢主席。')
  await page.goForward()
  await expect(page).toHaveURL(ai)
  await expect(language(page)).not.toBeChecked()

  await page.goBack()
  await expect(page).toHaveURL(employment)
  await page.goBack()
  await expect(demo).toBeVisible()
  await demo.click()
  await expect(transcript(page)).toContainText('谢谢主席。')

  await page.reload()
  await expect(language(page)).toBeChecked()
  await expect(transcript(page)).toContainText('Thank you, Chairperson.')
})

test('default redirect, shared debate URLs, and catch-all paths load the correct document', async ({ page }) => {
  await page.goto('/debate?query=abc#chart')
  await expect(page).toHaveURL(employment + '#chart')
  await expect(transcript(page)).toContainText('Thank you, Chairperson.')
  for (const [path, opening] of [
    [housing, 'Okay, is everybody ready?'],
    [ai, 'I move that this house believes'],
    [ai + '/extra', 'I move that this house believes'],
  ]) {
    await page.goto(path)
    await expect(page).toHaveURL(path)
    await expect(page).toHaveTitle('Debate Vis')
    await expect(transcript(page)).toContainText(opening)
    await expect(menu(page)).toBeHidden()
  }
})

test('following the canonical debate link from a longer catch-all route remounts its local selection', async ({ page }) => {
  await page.goto(ai + '/extra')
  await waitForDebate(page)
  const card = page.locator('#BlockCard0')
  await card.locator('.breadcrumbs').click()
  await expect(card).toHaveCSS('outline-style', 'solid')
  await selector(page).click()
  await menu(page).locator('a[href="' + ai + '"]').click()
  await expect(page).toHaveURL(ai)
  await expect(card).toHaveCSS('outline-style', 'none')
})
