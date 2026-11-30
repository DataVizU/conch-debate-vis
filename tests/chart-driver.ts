import type { Locator, Page } from '@playwright/test'

export async function waitForDebate(page: Page) {
  await page.locator('#BlockCard0').waitFor()
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })
}

// Hit the painted surface of a mark. The bounding-box center can miss thin arcs.
export async function paintedPoint(target: Locator) {
  return target.evaluate(element => {
    const rect = element.getBoundingClientRect()
    const candidates = [[rect.x + rect.width / 2, rect.y + rect.height / 2]]
    const path = element instanceof SVGPathElement ? element : element.querySelector('path')
    if (path) {
      for (const fraction of [.5, .25, .75, .1, .9]) {
        const point = path.getPointAtLength(path.getTotalLength() * fraction).matrixTransform(path.getScreenCTM() ?? undefined)
        candidates.push([point.x, point.y])
      }
    }
    // A theme sector and layered pattern glyph can have an unpainted centre.
    for (let y = 1; y < 20; y++) {
      for (let x = 1; x < 20; x++) {
        candidates.push([rect.x + x * rect.width / 20, rect.y + y * rect.height / 20])
      }
    }
    const point = candidates.find(([x, y]) => element.contains(document.elementFromPoint(x, y)))
    if (!point) throw Error('No exposed pixels on ' + (element.id || element.outerHTML.slice(0, 100)))
    return point
  })
}

export async function pointAt(page: Page, element: Locator, action: 'click' | 'hover' = 'click') {
  const [x, y] = await paintedPoint(element)
  await page.mouse.move(x, y)
  if (action === 'click') await page.mouse.click(x, y)
}

// Store highlighted IDs as compact ranges. For example, "0-3,7" means 0, 1, 2, 3 and 7.
function ranges(indices: number[]) {
  const values = [...new Set(indices)].sort((a, b) => a - b)
  const groups = []
  for (let i = 0; i < values.length;) {
    const start = values[i++]
    let last = start
    while (values[i] === last + 1) last = values[i++]
    groups.push(start === last ? String(start) : start + '-' + last)
  }
  return groups.join(',')
}

export async function chartState(page: Page, edgeOrder: Map<string, number>) {
  const raw = await page.evaluate(() => {
    const all = (selector: string) => [...document.querySelectorAll(selector)]
    const arcs = all('.BlockArc')
    const chosen = arcs.flatMap((g, i) => {
      return Number(g.getAttribute('stroke-width')) >= 26 ? [i] : []
    })
    const drawn = all('#ChordLinks > g').filter(g => g.querySelector('path'))
    const cards = all('[id^="BlockCard"]').filter(e => /^BlockCard\d+$/.test(e.id))
    const labels = all('#LegendForClashPoints input:checked')
      .map(input => input.nextElementSibling?.textContent?.trim())
    const marked: string[] = []
    for (const layer of all('.HighlightedUnits')) {
      const paths = new Set([...layer.querySelectorAll('path')].map(path => path.getAttribute('d')))
      if (!paths.size) continue
      const units = layer.previousElementSibling?.querySelectorAll(':scope > g') ?? []
      for (const unit of units) {
        if (paths.has(unit.querySelector('path')?.getAttribute('d') ?? null)) marked.push(unit.id)
      }
    }
    return {
      chosen, labels, marked,
      visible: drawn.map(g => g.id.slice(4)),
      expanded: drawn.filter(g => g.querySelectorAll(':scope > path').length === 3)
        .map(g => g.id.slice(4)),
      cards: cards.map(e => Number(e.id.slice(9))),
      outlined: cards.filter(e => e instanceof HTMLElement && e.style.outlineWidth === '2px').map(e => Number(e.id.slice(9)))
    }
  })
  const edgeIDs = (ids: string[]) => ranges(ids.map(id => {
    const index = edgeOrder.get(id)
    if (index === undefined) throw Error('Unexpected edge ' + id)
    return index
  }))
  const units = new Map<string, number[]>()
  for (const mark of raw.marked) {
    const match = /^StrategyRefutation through (\w+)Session(\d+)Usage(\d+)$/.exec(mark)
    if (!match) throw Error('Unknown strategy unit ' + mark)
    const [, strategy, session, order] = match
    const key = strategy + session
    if (!units.has(key)) units.set(key, [])
    units.get(key)!.push(Number(order))
  }
  return {
    blocks: ranges(raw.chosen),
    edges: edgeIDs(raw.visible),
    expanded: edgeIDs(raw.expanded),
    units: [...units.keys()].sort().map(key => key + ':' + ranges(units.get(key)!)).join(' '),
    cards: ranges(raw.cards),
    outlined: ranges(raw.outlined),
    labels: raw.labels.join(' / ')
  }
}

export function chartTargets(page: Page, id: string) {
  const gaokao = id === 'c1c53be8-ebb9-4b50-a5b7-a31990543d00'
  return {
    // Choose a multi-block turn. The Gaokao cross-examination also has
    // multiple turns within this session.
    arc: page.locator('.SessionInteractionSpiral').nth(gaokao ? 1 : 2).locator('.BlockArc').nth(gaokao ? 4 : 1),
    otherTurn: page.locator('.SessionInteractionSpiral').nth(1).locator('.BlockArc').nth(9),
    otherSession: page.locator('.SessionInteractionSpiral').nth(6).locator('.BlockArc').first(),
    pie: page.locator('#SessionPies > g').nth(1),
    unit: page.locator('.Units > g').first(),
    pattern: page.locator('#StrategyView g[role="button"] > rect').last(),
    themeText: page.locator('#SessionSpirals textPath').first(),
    chord: page.locator('#NodesInSession0 path').nth(1),
    clash: page.locator('#LegendForClashPoints input[name="accordion"]').first(),
    theme: page.locator('#LegendForClashPoints input[name^="accordion-"]').first(),
    header: page.locator('#StrategyView rect[id^="strategy"]').first()
  }
}

export type ChartStep = [label: string, target?: keyof ReturnType<typeof chartTargets> | 'clear']

export const actions: ChartStep[] = [
  ['initial'], ['session', 'arc'], ['turn', 'arc'], ['block', 'arc'], ['block off', 'arc'], ['reset arc', 'clear'],
  ['clash', 'clash'], ['theme', 'theme'], ['pinned theme + chord', 'chord'], ['pie', 'pie'], ['pie off', 'pie'],
  ['reset pie', 'clear'], ['strategy unit', 'unit'], ['pattern', 'pattern'], ['pattern off', 'pattern'],
  ['reset strategy', 'clear'], ['theme sector', 'themeText'], ['theme sector off', 'themeText']
]

// A pinned theme entered from a focused block has a different highlight set
// than the same theme entered from the empty canvas.
export const crossViewActions: ChartStep[] = [
  ['unit to prime', 'unit'], ['theme from block', 'themeText'], ['clear', 'clear'],
  ['clash', 'clash'], ['theme on', 'theme'], ['theme off', 'theme'], ['clash off', 'clash'],
  ['initial pattern', 'pattern'], ['then unit', 'unit'], ['then pie', 'pie'], ['then pie off', 'pie']
]

export const crossTurnActions: ChartStep[] = [
  ['chooseSession', 'arc'], ['chooseTurn', 'arc'], ['chooseBlock', 'arc'],
  ['other turn', 'otherTurn'], ['other block', 'otherTurn'], ['other session', 'otherSession'],
  ['another turn', 'otherSession'], ['another block', 'otherSession'], ['back', 'arc']
]

export async function clickChart(page: Page, target: ReturnType<typeof chartTargets>, name: ChartStep[1]) {
  if (name === 'clear') {
    const svg = page.locator('#MainVisualizaion > svg')
    const rect = await svg.boundingBox()
    // Empty top-left corner of the chart (the SVG itself receives this click).
    if (!rect) throw Error('Chart is hidden')
    const x = rect.x + 4, y = rect.y + 12
    const clear = await svg.evaluate((el, p) => document.elementFromPoint(p[0], p[1]) === el, [x, y])
    if (!clear) throw Error('Canvas reset point is covered')
    await page.mouse.click(x, y)
  } else if (name === 'clash' || name === 'theme') {
    // Playwright waits for the accordion's height transition to settle.
    await target[name].click()
  } else if (name) {
    await pointAt(page, target[name])
  }
  // Remove transient mouseover and focus highlights before comparing selections.
  await page.mouse.move(5, 5)
}

export function chartFlows(id: string): [string, ChartStep[]][] {
  const flows: [string, ChartStep[]][] = [
    ['drill and toggle', actions], ['cross-view switches', crossViewActions]
  ]
  if (id === 'c1c53be8-ebb9-4b50-a5b7-a31990543d00') flows.push(['cross-examination', crossTurnActions])
  return flows
}
export type ChartSnapshot = Awaited<ReturnType<typeof chartState>>
export type ChartSnapshots = Record<string, Record<string, Record<string, ChartSnapshot>>>
