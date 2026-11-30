import type { Locator, Page } from '@playwright/test'
import { expect, test } from './fixtures'
import { waitForDebate } from './chart-driver'

const ai = '/debate/b198af96-8175-427b-98f4-cfc4d14c28ea'
const employment = '/debate/c1c53be8-ebb9-4b50-a5b7-a31990543d00'
const position = (page: Page) => page.evaluate(() => [window.scrollX, window.scrollY])
const transcript = (page: Page) => page.locator('#BlockCard0 .BlockContent').first()

async function activate(locator: Locator, touch: boolean, position?: { x: number; y: number }) {
  // Chromium scrolls links into view before dispatching the click. This is the
  // position the previous history entry should recover when we return to it.
  const [atClick] = await Promise.all([
    locator.evaluate(node => new Promise<[number, number]>(resolve => {
      node.addEventListener('click', () => resolve([scrollX, scrollY]), { once: true })
    })),
    touch ? locator.tap({ position }) : locator.click({ position }),
  ])
  return atClick
}

for (const touch of [true, false]) {
  test.describe(touch ? '390px touch viewport' : '1280px desktop viewport', () => {
    test.use({ hasTouch: touch, viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 } })

    test('debate navigation preserves horizontal scroll and browser history restores the clicked position', async ({ page }) => {
      await page.goto('/debate')
      await waitForDebate(page)
      await page.evaluate(() => window.scrollTo(1800, 0))
      const button = page.locator('main button').first()
      if (touch) await button.tap({ position: { x: 760, y: 18 } })
      else await button.click({ position: { x: 760, y: 18 } })
      const target = page.getByRole('link', { name: 'Artificial Intelligence Poses an Existential Threat' })
      const chartTop = await page.locator('main > .grid').evaluate(el => el.getBoundingClientRect().top + scrollY)
      const [x, y] = await activate(target, touch, { x: 80, y: 14 })
      expect(x).toBeGreaterThan(0)
      await expect(page).toHaveURL(ai)
      await expect(transcript(page)).toContainText('I move that this house')
      // Navigation resets scrollTop when the chart's top edge is offscreen.
      const destination = [x, y > chartTop ? 0 : y]
      await expect.poll(() => position(page)).toEqual(destination)
      await expect(page.locator('body')).toBeFocused()
      await page.goBack()
      await expect(transcript(page)).toContainText('Thank you, Chairperson')
      await expect.poll(() => position(page)).toEqual([x, y])
      await page.goForward()
      await expect(transcript(page)).toContainText('I move that this house')
      await expect.poll(() => position(page)).toEqual(destination)

      if (touch) {
        const language = page.locator('main input[type=checkbox]')
        await language.tap()
        await expect(language).not.toBeChecked()
        const card = page.locator('#BlockCard0')
        await card.locator('.BlockContent').first().tap({ position: { x: 70, y: 10 } })
        await expect(card).toHaveCSS('outline-style', 'solid')
        await card.locator('.ClashPointInBlock').first().tap({ position: { x: 70, y: 10 } })
        await expect(page.locator('.HighlightedUnits path')).toHaveCount(20)
        await expect(page.locator('.session-order')).toHaveText('Session 1')
      }
    })

    test('entering the demo resets vertical scroll and Back returns to the article link', async ({ page }) => {
      await page.route('https://www.youtube.com/**', route => route.abort())
      await page.goto('/')
      const demo = page.getByRole('link', { name: 'Try Conch Demo' })
      const [x, y] = await activate(demo, touch)
      expect(y).toBeGreaterThan(0)
      await expect(page).toHaveURL(employment)
      await expect(transcript(page)).toContainText('Thank you, Chairperson')
      await expect.poll(() => position(page)).toEqual([x, 0])
      await page.goBack()
      await expect(demo).toBeVisible()
      await expect.poll(() => position(page)).toEqual([x, y])
    })
  })
}
