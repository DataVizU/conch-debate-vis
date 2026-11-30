import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('the contents, keyboard and numbered URLs all open the selected slide', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Debate 101: Foundational Elements', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Go to next slide' }).click()
  await page.getByRole('link', { name: 'What is Debate?', exact: true }).click()
  await expect(page).toHaveURL(/\/3$/)
  const response = await page.reload()
  expect(response?.status()).toBe(200)
  const slide = page.locator('.slidev-page-3')
  await expect(slide.getByRole('heading', { name: 'What is Debate?' })).toBeVisible()
  await expect(slide.locator('.mermaid svg .node')).toHaveCount(6)
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { name: 'Arguments and Argumentation in Debate', exact: true })).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(page).toHaveURL(/\/3$/)
})

test('all ten slide URLs show their heading and complete diagrams', async ({ page }) => {
  const slides: [string, number][] = [
    ['Debate 101: Foundational Elements', 0],
    ['Table of Contents', 0],
    ['What is Debate?', 6],
    ['Arguments and Argumentation in Debate', 5],
    ['Arguments and Argumentation in Debate Analysis', 9],
    ['What is Refutation?', 6],
    ['The Clash in Debate', 0],
    ['The Clash in Debate', 7],
    ['The Difference between Clash and Argument', 3],
    ['Learning and Growth Through Debate: The Power of Refutation and Clash', 0],
  ]
  for (const [index, [heading, nodeCount]] of slides.entries()) {
    const slideNumber = index + 1
    const response = await page.goto(`/${slideNumber}`)
    expect(response?.status()).toBe(200)
    const slide = page.locator(`.slidev-page-${slideNumber}`)
    await expect(slide.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await expect(slide.locator('.mermaid svg .node')).toHaveCount(nodeCount)
  }
})

test('the presentation downloads its bundled PDF', async ({ page }) => {
  await page.goto('/10')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download as PDF' }).click(),
  ])
  const file = await download.path()
  if (!file) throw new Error('The PDF download did not finish')
  const original = await readFile(new URL('../public/Debate101.pdf', import.meta.url))
  expect((await readFile(file)).equals(original)).toBe(true)
})
