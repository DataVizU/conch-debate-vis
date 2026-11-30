import { test, expect } from './fixtures'
import { readFileSync } from 'node:fs'
import debates from '../src/data/debates.json' with { type: 'json' }
import { chartFlows, chartTargets, chartState, clickChart, pointAt, waitForDebate, type ChartSnapshots } from './chart-driver'

const snapshots: ChartSnapshots = JSON.parse(readFileSync(new URL('./fixtures/chart-selections.json', import.meta.url), 'utf8'))

for (const { id, englishName } of debates) {
  test.describe(englishName, () => {
    const debate: { edges: { id: string }[] } = JSON.parse(readFileSync(new URL('../src/data/debates/' + id + '.json', import.meta.url), 'utf8'))
    const edgeOrder = new Map(debate.edges.map((edge, i) => [edge.id, i]))
    test.beforeEach(async ({ page }) => {
      await page.goto('/debate/' + id)
      await expect(page.locator('#SessionSpirals textPath').first()).toBeVisible()
      await waitForDebate(page)
    })

    for (const [flow, steps] of chartFlows(id)) {
      test('linked selections during ' + flow, async ({ page }) => {
        const target = chartTargets(page, id)
        for (const [step, action] of steps) {
          await test.step(step, async () => {
            await clickChart(page, target, action)
            const expected = snapshots[id][flow][step]
            await expect.poll(() => chartState(page, edgeOrder), { message: step + ': linked selections' }).toEqual(expected)
          })
        }
      })
    }

    test('hover reveals the addressed mark or tooltip and clears on pointer exit', async ({ page }) => {
      const target = chartTargets(page, id)
      await pointAt(page, target.arc, 'hover')
      const width = () => target.arc.evaluate(el => Number(el.getAttribute('stroke-width')))
      await expect.poll(width).toBe(22)
      await page.mouse.move(5, 5)
      await expect.poll(width).toBe(20)

      const edge = page.locator('#ChordLinks > g').first()
      await pointAt(page, edge, 'hover')
      await expect(edge).toHaveCSS('stroke-width', '4px')
      await page.mouse.move(5, 5)
      await expect(edge).toHaveCSS('stroke-width', '2px')

      const firstPath = await target.unit.locator('path').getAttribute('d')
      await pointAt(page, target.unit, 'hover')
      const highlights = page.locator('.HighlightedUnits path')
      await expect(highlights).toHaveCount(1)
      await expect(highlights).toHaveAttribute('d', firstPath!)
      await page.mouse.move(5, 5)
      await expect(highlights).toHaveCount(0)

      const name = await target.header.evaluate(el => el.id.slice(el.id.indexOf('_') + 1))
      const tooltip = page.getByRole('tooltip')
      await pointAt(page, target.header, 'hover')
      await expect(tooltip).toContainText(name)
      await pointAt(page, target.themeText, 'hover')
      await expect(tooltip).toContainText('Theme:')
      await expect(tooltip).toContainText((await target.themeText.textContent())!)
      await expect(tooltip).toContainText('Affirmative Viewpoint:')
      await expect(tooltip).toContainText('Negative Viewpoint:')
      await page.mouse.move(5, 5)
      await expect(tooltip).toBeHidden()
      await expect.poll(() => chartState(page, edgeOrder)).toEqual(snapshots[id]['drill and toggle'].initial)
    })
  })
}
