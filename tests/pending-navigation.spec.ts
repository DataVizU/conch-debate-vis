import { expect, test } from './fixtures'
import { waitForDebate } from './chart-driver'

test('choosing the current debate cancels an earlier navigation with a pending data chunk', async ({ page }) => {
  const employment = '/debate/c1c53be8-ebb9-4b50-a5b7-a31990543d00'
  const aiId = 'b198af96-8175-427b-98f4-cfc4d14c28ea'
  await page.goto(employment)
  await waitForDebate(page)
  // Vite serves JSON modules in development and named JS chunks in production.
  const chunk = new RegExp(aiId + '[^/]*\\.(json|js)(\\?|$)')
  let resume!: () => void
  const pause = new Promise<void>(resolve => { resume = resolve })
  await page.route(chunk, async route => {
    await pause
    await route.continue()
  }, { times: 1 })
  await page.locator('main button').first().click()
  const menu = page.locator('main ul').first()
  const historyLength = await page.evaluate(() => history.length)
  const started = page.waitForRequest(chunk)
  await menu.locator('a').nth(2).click()
  await started
  await menu.locator('a').first().click()
  const response = page.waitForResponse(chunk)
  resume()
  await (await response).finished()
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))

  await expect(page).toHaveURL(employment)
  await expect(page.locator('#BlockCard0 .BlockContent').first()).toContainText('Thank you, Chairperson')
  expect(await page.evaluate(() => history.length)).toBe(historyLength)
})
