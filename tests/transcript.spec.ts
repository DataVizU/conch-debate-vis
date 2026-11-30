import { waitForDebate } from './chart-driver'
import type { Locator, Page } from '@playwright/test'
import { test, expect } from './fixtures'

const employment = '/debate/c1c53be8-ebb9-4b50-a5b7-a31990543d00'
const housing = '/debate/5f9e7791-84a5-48b4-8830-f4f262b46fff'
const ai = '/debate/b198af96-8175-427b-98f4-cfc4d14c28ea'

const sessionScroller = (page: Page) => page.locator('#ContentView [id$="Content"]')
const selectedCells = (page: Page) => page.locator('.HighlightedUnits path')
const card = (page: Page, order: number) => page.locator('#BlockCard' + order)
const moveAside = (page: Page) => page.mouse.move(2, 2)

async function openDebate(page: Page, route: string) {
  await page.goto(route)
  await waitForDebate(page)
}

// Check the full sequence of card IDs, independently of the highlighted subset.
async function expectCards(page: Page, first: number, last: number) {
  const expected = Array.from({ length: last - first + 1 }, (_, i) => first + i)
  await expect.poll(() => sessionScroller(page).locator(':scope > [id^="BlockCard"]')
    .evaluateAll(elements => elements.map(el => Number(el.id.slice(9))))).toEqual(expected)
}

async function expectOutlined(page: Page, orders: number[]) {
  await expect.poll(() => page.locator('[id^="BlockCard"]').evaluateAll(elements =>
    elements.filter(el => getComputedStyle(el).outlineStyle === 'solid').map(el => Number(el.id.slice(9)))
  )).toEqual(orders)
}

async function select(page: Page, el: Locator) {
  await el.click()
  await moveAside(page)
}

async function expectListScroll(page: Page, offset: number) {
  await expect.poll(() => sessionScroller(page).evaluate(el => el.scrollTop)).toBeCloseTo(offset, 0)
  expect(await page.evaluate(() => [window.scrollX, window.scrollY])).toEqual([0, 0])
}

async function expectCardScroll(page: Page, order: number) {
  const offset = await card(page, order).evaluate(el => {
    if (!(el instanceof HTMLElement) || !el.parentElement) throw Error('Missing transcript card')
    const parent = el.parentElement
    return Math.max(0, Math.min(el.offsetTop - parent.offsetTop - 32, parent.scrollHeight - parent.clientHeight))
  })
  await expectListScroll(page, offset)
}

test('hovering a transcript card lifts it; selecting the card reverses the hover offset', async ({ page }) => {
  await openDebate(page, employment)
  const block = card(page, 0)
  const heading = block.locator('.breadcrumbs')
  const top = (await block.boundingBox())!.y
  await heading.hover()
  await expect.poll(async () => (await block.boundingBox())!.y).toBe(top - 4)
  await expect(block).toHaveCSS('outline-style', 'none')
  await heading.click()
  await expect(block).toHaveCSS('outline-width', '2px')
  await expect.poll(async () => (await block.boundingBox())!.y).toBe(top + 4)
  await moveAside(page)
  await expect.poll(async () => (await block.boundingBox())!.y).toBe(top)
  await expectCards(page, 0, 3)

  // The bottom gutter belongs to the session, even outside the scrolling list.
  const panel = page.locator('#SessionContainer0')
  const bounds = await panel.boundingBox()
  await panel.click({ position: { x: 20, y: bounds!.height - 6 } })
  await expectOutlined(page, [])
  await expectListScroll(page, 0)
})

test('card and topic chips synchronize chart selections and transcript scrolling across sessions', async ({ page }) => {
  await openDebate(page, employment)
  const first = card(page, 0)
  await select(page, first.locator('.breadcrumbs'))
  const chip = first.locator('.ClashPointInBlock').first()
  await select(page, chip)
  await expectOutlined(page, [0])
  await expect(selectedCells(page)).toHaveCount(75)
  await select(page, chip)
  await expectOutlined(page, [])
  await expect(selectedCells(page)).toHaveCount(0)

  // This usage is in block 69, halfway through session four's transcript.
  await select(page, page.locator('.Units > g').nth(2))
  await expectCards(page, 52, 101)
  await expectOutlined(page, [69])
  await expectCardScroll(page, 69)
  await select(page, card(page, 69).locator('.breadcrumbs'))
  await select(page, card(page, 69).locator('.ClashPointInBlock').first())
  await expectCards(page, 52, 101)
  await expect(selectedCells(page)).toHaveCount(75)
  await expectOutlined(page, [52, 53, 55, 56, 57, 58, 59, 60, 64, 65, 67, 68, 69, 71, 76, 78, 84, 85, 88, 89])
  const chipBox = await card(page, 69).locator('.ClashPointInBlock').first().boundingBox()
  const listBox = await sessionScroller(page).boundingBox()
  expect(chipBox!.y).toBeGreaterThanOrEqual(listBox!.y)
  expect(chipBox!.y + chipBox!.height).toBeLessThanOrEqual(listBox!.y + listBox!.height)
  expect(await page.evaluate(() => [window.scrollX, window.scrollY])).toEqual([0, 0])

  await select(page, page.locator('.session-order'))
  await expectListScroll(page, 0)
  await expect(selectedCells(page)).toHaveCount(9)
})

test('a chip in another session returns to the first matching AI transcript', async ({ page }) => {
  await openDebate(page, ai)
  await select(page, page.locator('.Units > g').first())
  await expectCards(page, 11, 20)
  await expectOutlined(page, [19])
  await expectCardScroll(page, 19)
  await select(page, card(page, 19).locator('.ClashPointInBlock').first())
  await expectCards(page, 0, 3)
  await expectOutlined(page, [0, 2, 3])
  await expectListScroll(page, 0)
  await expect(selectedCells(page)).toHaveCount(20)
})

test('a wheel over a long speech scrolls its text independently of the transcript and document', async ({ page }) => {
  await openDebate(page, ai)
  const speech = card(page, 2).locator(':scope > div').last()
  await speech.scrollIntoViewIfNeeded()
  const box = await speech.boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + 200)
  const outerScroll = await sessionScroller(page).evaluate(el => el.scrollTop)
  expect(outerScroll).toBeGreaterThan(0)
  expect(await speech.evaluate(el => el.scrollHeight - el.clientHeight)).toBeGreaterThan(120)
  await page.mouse.wheel(0, 120)
  await expect.poll(() => speech.evaluate(el => el.scrollTop)).toBe(120)
  await expectListScroll(page, outerScroll)
})

test('switching between themes in one clash and closing a chip respect the focused card', async ({ page }) => {
  await openDebate(page, ai)
  const first = card(page, 0)
  const doom = first.locator('.ClashPointInBlock').first()
  const pace = first.locator('.ClashPointInBlock').nth(1)
  await select(page, doom)
  await expect(selectedCells(page)).toHaveCount(2)
  await select(page, first.locator('.breadcrumbs'))
  await select(page, card(page, 2).locator('.ClashPointInBlock').first())
  await expectOutlined(page, [])
  await expect(selectedCells(page)).toHaveCount(0)
  await expectCards(page, 0, 3)
  await select(page, doom)
  await expect(selectedCells(page)).toHaveCount(2)
  await select(page, pace)
  await expect(selectedCells(page)).toHaveCount(3)
  await select(page, first.locator('.breadcrumbs'))
  await select(page, pace)
  await expectOutlined(page, [0])
  await expect(selectedCells(page)).toHaveCount(0)
  await expectListScroll(page, 0)
})

test('housing chips handle both a bare clash and a themed clash in a different session', async ({ page }) => {
  await openDebate(page, housing)
  const chip = card(page, 0).locator('.ClashPointInBlock').first()
  await expect(chip).toHaveText('Benefits to the unhoused')
  await select(page, chip)
  await expect(selectedCells(page)).toHaveCount(13)
  await expect(card(page, 0)).toHaveCSS('outline-width', '2px')
  await select(page, chip)
  await expectOutlined(page, [])
  await expect(selectedCells(page)).toHaveCount(0)

  await select(page, page.locator('.Units > g').first())
  await expectCards(page, 10, 28)
  await expectOutlined(page, [17])
  await expectCardScroll(page, 17)
  await select(page, card(page, 17).locator('.ClashPointInBlock').first())
  await expectCards(page, 0, 9)
  await expectOutlined(page, [2, 8])
  await expectCardScroll(page, 2)
  await expect(selectedCells(page)).toHaveCount(45)
})
