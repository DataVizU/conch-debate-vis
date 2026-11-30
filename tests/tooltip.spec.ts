import { expect, test } from './fixtures'
import { waitForDebate } from './chart-driver'

const debate = '/debate/c1c53be8-ebb9-4b50-a5b7-a31990543d00'

test('the strategy tooltip keeps its width and moves to the left of the icon near the viewport edge', async ({ page }) => {
  await page.goto(debate)
  await waitForDebate(page)
  const icon = page.locator('#StrategyView g:has(> rect[id^=strategy])').first()
  const tip = page.getByRole('tooltip')
  await icon.hover()
  await expect(tip).toContainText('Refutation through Inadequacy:')
  await expect(tip).toContainText('Demonstrate inadequacy')
  const bounds = async () => {
    const anchor = await icon.boundingBox()
    const box = await tip.boundingBox()
    if (!anchor || !box) return null
    return {
      width: Math.round(box.width),
      above: Math.round(anchor.y - box.y - box.height),
      left: Math.round(anchor.x - box.x - box.width),
    }
  }
  // The tooltip's maximum width is 562.5px with a 10px anchor gap.
  await expect.poll(bounds).toMatchObject({ width: 563, above: 10 })
  await page.setViewportSize({ width: 810, height: 770 })
  await expect.poll(bounds).toMatchObject({ width: 563, left: 10 })
  await page.mouse.move(20, 20)
  await expect(tip).toBeHidden()
})

test('hovering neighboring transcript annotations replaces the explanation and scrolling away dismisses it', async ({ page }) => {
  await page.goto(debate)
  await waitForDebate(page)
  const chip = page.locator('#BlockCard0 .ClashPointInBlock').first()
  const tip = page.getByRole('tooltip')
  const labels = chip.locator('[data-tip]')
  const theme = labels.nth(0)
  const viewpoint = labels.nth(1)
  await theme.hover()
  await expect(tip).toContainText('They debated whether the core consideration')
  await viewpoint.hover()
  await expect(tip).not.toContainText('They debated whether the core consideration')
  await expect(tip).toContainText('job-related benefits first')
  await page.mouse.wheel(0, 400)
  await expect(tip).toBeHidden()
})
