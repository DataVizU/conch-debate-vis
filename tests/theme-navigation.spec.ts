import { expect, test } from './fixtures'

const employment = '/debate/c1c53be8-ebb9-4b50-a5b7-a31990543d00'
const housing = '/debate/5f9e7791-84a5-48b4-8830-f4f262b46fff'

test('a theme survives changing debate and returning, until the document reloads', async ({ page }) => {
  await page.goto(employment)
  const clash = page.locator('input[name="accordion"]:has(+ div:has-text("Value Prioritization"))')
  const theme = page.locator('input[name="accordion-Value Prioritization"]:has(+ div:has-text("Chief Factor"))')
  await clash.click()
  await theme.click()
  await expect(theme).toBeChecked()

  await page.locator('main').getByRole('button').first().click()
  await page.locator(`main ul a[href="${housing}"]`).click()
  await expect(page).toHaveURL(housing)
  await expect(page.locator('#BlockCard0')).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(employment)
  await expect(theme).toBeChecked()
  await expect(clash).not.toBeChecked()

  await page.reload()
  await expect(theme).not.toBeChecked()
})
