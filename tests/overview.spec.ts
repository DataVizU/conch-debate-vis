import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { test, expect } from './fixtures'
import { pointAt } from './chart-driver'
import debates from '../src/data/debates.json' with { type: 'json' }
import vocabulary from '../src/data/strategies.json' with { type: 'json' }
import type { FlashpointGraph, ParallelSpiralsConfig, StrategyUsage } from '../src/lib/data'

type Ref = number | string
interface DiagramData {
  config: ParallelSpiralsConfig
  graphs: FlashpointGraph[]
  edges: { id: string; sourceContentId: string; targetContentId: string; flashpoints: Ref[] }[]
  blocks: {
    sessionOrder: number; turnOrder: number; groupType: number; count: number
    clashPoints: Ref[]
    contents: { id: string; strategyUsage: StrategyUsage[] }[]
  }[]
}
const colors = ['#D35758', '#E6744D', '#EDBE59', '#4A9063', '#72B1D2', '#465AB2', '#7D4E9F']
const sides = ['#dbdbdb', '#44474d']
const unique = <T>(items: T[]): T[] => [...new Set(items)]

function chartModel(id: string) {
  const raw: DiagramData = JSON.parse(readFileSync(new URL('../src/data/debates/' + id + '.json', import.meta.url), 'utf8'))
  const name = (ref: Ref) => typeof ref === 'number' ? raw.graphs[ref].flashpoint : ref
  const blocks = raw.blocks.map((b, order) => ({
    ...b, order, names: b.clashPoints.map(name),
    strategyNames: unique(b.contents.flatMap(c => c.strategyUsage.map(s => s.strategy))).filter(s => s !== 'No Strategy')
  }))
  const { config, graphs } = raw
  const sessions = config.a.map((_, i) => blocks.filter(b => b.sessionOrder === i))
  const clashes = unique(graphs.map(g => g.flashpoint)).sort((a, b) =>
    graphs.filter(g => g.flashpoint === b).length - graphs.filter(g => g.flashpoint === a).length)
  const byContent = new Map(blocks.flatMap(block => block.contents.map(c => [c.id, block] as const)))
  // Only cross-block edges annotated with a visible clash appear in the chord diagram.
  const edges = raw.edges.filter(e => e.flashpoints.some(f => clashes.includes(name(f))) &&
    byContent.get(e.sourceContentId) !== byContent.get(e.targetContentId))
  const strategyMax = (s: string) => Math.max(...sessions.map(bs => bs.filter(b => b.strategyNames.includes(s)).length))
  const columns = Object.keys(vocabulary.strategyMap).filter(s => s !== 'No Strategy').sort((a, b) => strategyMax(a) - strategyMax(b))
  return { config, blocks, sessions, graphs, clashes, edges, allEdges: raw.edges, byContent, columns, strategyMax }
}
type ChartModel = ReturnType<typeof chartModel>

// Use midpoint integration and bisection to check the plotted boundaries independently.
function expectedBlockStarts({ config, sessions }: ChartModel) {
  const { thetaStart: starts, thetaEnd: ends, a, b } = config
  function length(s: number, from: number, to: number) {
    const step = (to - from) / 10000
    let total = 0
    for (let i = 0; i < 10000; i++) {
      const r = a[s] + b * (from + (i + .5) * step)
      total += Math.sqrt(b * b + r * r) * step
    }
    return total
  }
  const perWord = length(0, starts[0], ends[0]) / sessions[0].reduce((sum, b) => sum + b.count, 0)
  return sessions.flatMap((blocks, i) => {
    let start = starts[i]
    return blocks.map(block => {
      const theta = start
      const radius = a[i] + b * theta
      let lo = theta, hi = ends[i]
      while (hi - lo > 1e-6) {
        start = (hi + lo) / 2
        if (length(i, theta, start) < block.count * perWord) lo = start
        else hi = start
      }
      return [config.x0 + radius * Math.sin(theta), config.y0 - radius * Math.cos(theta)]
    })
  })
}

async function selectedBlocks(page: Page) {
  return page.locator('.BlockArc').evaluateAll(arcs => arcs.flatMap((p, i) =>
    Number(p.getAttribute('stroke-width')) >= 26 ? [i] : []))
}

async function drawnEdges(page: Page) {
  return page.locator('#ChordLinks > g').evaluateAll(gs => gs.map(g => g.id.slice(4)))
}

async function park(page: Page) { await page.mouse.move(2, 2) }

for (const {id, englishName} of debates) {
  const model = chartModel(id)
  const { config, blocks, sessions, clashes, graphs, columns, edges } = model
  test.describe(englishName + ' — overview', () => {
    test.beforeEach(async ({page}) => {
      await page.goto('/debate/' + id)
      await expect(page.locator('#SessionSpirals textPath').first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
    })

    test('layers, sampled spiral boundaries, chord bands and edge sides', async ({page}) => {
      const canvas = page.locator('#MainVisualizaion > svg')
      await expect(canvas).toHaveAttribute('width', '1268')
      await expect(canvas).toHaveAttribute('height', '1290')
      expect(await canvas.locator(':scope > g').evaluateAll(gs => gs.map(g => g.id || g.classList[0])))
        .toEqual(['SessionSpirals', 'ChordNodes', 'ChordLinks', ...sessions.map(() => 'SessionInteractionSpiral'), 'StrategyView'])

      const expectedStarts = expectedBlockStarts(model)
      const positions = await page.locator('.BlockArc').evaluateAll(paths => paths.map(p => {
        const { x, y } = (p as SVGPathElement).getPointAtLength(0)
        return { x, y, color: p.getAttribute('stroke'), width: p.getAttribute('stroke-width') }
      }))
      expect(positions).toHaveLength(blocks.length)
      positions.forEach((p, i) => {
        expect(p.x).toBeCloseTo(expectedStarts[i][0], 2)
        expect(p.y).toBeCloseTo(expectedStarts[i][1], 2)
        expect(p.color).toBe(sides[blocks[i].groupType])
        expect(p.width).toBe('20')
      })

      const bands = await page.locator('#ChordNodes > g').evaluateAll(groups => groups.map(g =>
        [...g.querySelectorAll('path')].map(p => {
          const { x, y } = p.getPointAtLength(0)
          return { x, y, color: p.getAttribute('fill') }
        })))
      sessions.forEach((session, s) => {
        const names = session.flatMap(b => b.names)
        const matched = names.filter(n => clashes.includes(n))
        const present = clashes.filter(c => matched.includes(c))
        expect(bands[s]).toHaveLength(present.length)
        let radial = config.a0
        present.forEach((clash, index) => {
          const start = bands[s][index]
          expect(Math.hypot(start.x - config.x0, start.y - config.y0)).toBeCloseTo(radial + config.b * config.thetaStart[s], 2)
          expect(start.color).toBe(colors[clashes.indexOf(clash)])
          radial -= 40 * matched.filter(n => n === clash).length / matched.length
        })
      })
      expect(await drawnEdges(page)).toEqual(edges.map(e => e.id))
      const gradients = await page.locator('#ChordLinks > g').evaluateAll(gs => gs.map(g => g.querySelectorAll('linearGradient').length))
      expect(gradients).toEqual(edges.map(e => model.byContent.get(e.sourceContentId)?.groupType === model.byContent.get(e.targetContentId)?.groupType ? 0 : 2))
    })

    test('all disagreement label triples, session pies, strategy columns, usage units and patterns', async ({page}) => {
      const groups = await page.locator('.SessionSpiral').evaluateAll(gs => gs.map(g =>
        [...g.querySelectorAll('g[role="button"]')].map(region => [...region.querySelectorAll('textPath')].map(p => p.textContent))))
      sessions.forEach((bs, s) => {
        const refs = bs.flatMap(b => b.clashPoints).filter((v): v is number => typeof v === 'number')
        const themes = unique(refs.map(r => graphs[r].theme.content))
        expect(groups[s].map(g => g[0])).toEqual(themes)
        for (const [i, theme] of themes.entries()) {
          const graph = graphs[refs.find(r => graphs[r].theme.content === theme)!]
          expect(groups[s][i][1]).toBe(graph.proWord.content + ' | ' + graph.conWord.content)
          const used = unique(bs.filter(b => b.clashPoints.some(r => typeof r === 'number' && graphs[r].theme.content === theme))
            .flatMap(b => b.strategyNames))
          const order = ['Evidence','Reasoning','Inadequacy','Agreement','Ignoring']
          expect(groups[s][i][2]).toBe(used.map(s => String.fromCharCode(0xe000 + order.indexOf(s.split(' ').at(-1)!))).join(' '))
        }
      })
      const headers = page.locator('#StrategyView rect[id^="strategy"]')
      expect(await headers.evaluateAll(rs => rs.map(r => r.id.slice(r.id.indexOf('_') + 1)))).toEqual(columns)
      const units = await page.locator('#StrategyView .Units').evaluateAll(gs => gs.map(g =>
        [...g.children].map(unit => [unit.id, unit.getAttribute('aria-label'), unit.firstElementChild?.getAttribute('fill')])))

      columns.forEach((strategy, i) => {
        sessions.forEach((bs, s) => {
          const sorted = bs.filter(b => b.strategyNames.includes(strategy)).sort((a,b) => a.groupType - b.groupType)
          expect(units[i * sessions.length + s]).toEqual(sorted.map((b,k) =>
            ['Strategy' + strategy + 'Session' + s + 'Usage' + k, strategy + ', block ' + (b.order+1), b.groupType ? '#bebec2' : '#ededed']))
        })
      })
      const patterns = page.locator('#StrategyView g[role="button"]').filter({has:page.locator(':scope > rect')})
      const names = await patterns.evaluateAll(groups => groups.map(g => g.getAttribute('aria-label')).sort())
      expect(names).toEqual(blocks.filter(b => b.strategyNames.length > 1).map(b => columns.filter(s => b.strategyNames.includes(s)).join(' + ')).sort())

      const pies = page.locator('#SessionPies > g')
      expect(await pies.evaluateAll(gs => gs.map(g => g.getAttribute('transform'))))
        .toEqual(sessions.map((_, s) => `translate(${config.x0},${config.y0 - config.a[s] - config.r[s] + 1 + config.r[s]})`))
      const sectors = await pies.evaluateAll(gs => gs.map(g => [...g.querySelectorAll('path,circle')].map(p => p.getAttribute('fill'))))
      expect(sectors).toEqual(sessions.map(bs => unique(bs.map(b => b.groupType)).sort().map(i => sides[i])))
    })

    test('clash queries, nested theme edge endpoints, matching and nonmatching block paths', async ({page}) => {
      const clash = clashes[0]
      const radio = page.locator('#LegendForClashPoints input[name="accordion"]').first()
      await radio.click()
      const matched = blocks.filter(b => b.names.includes(clash))
      await expect.poll(() => selectedBlocks(page)).toEqual(matched.map(b => b.order))
      const graphIds = new Set(graphs.filter(g => g.flashpoint === clash).flatMap(g => g.edgesId))
      await expect.poll(() => drawnEdges(page)).toEqual(edges.filter(e => graphIds.has(e.id)).map(e => e.id))
      const drawn = page.locator('#ChordLinks > g')
      expect(await drawn.evaluateAll(gs => gs.every(g => g.querySelectorAll('path').length === 3 &&
        g.querySelector('path')?.getAttribute('stroke') === '#D35758'))).toBe(true)

      const theme = page.locator('#LegendForClashPoints input[name^="accordion-"]').first()
      await theme.click()
      const pinned = await theme.getAttribute('aria-label')
      const themeIds = new Set(graphs.filter(g => g.theme.content === pinned).flatMap(g => g.edgesId))
      const entry = model.byContent
      const endpoints = unique(model.allEdges.filter(e => themeIds.has(e.id)).flatMap(e => [entry.get(e.sourceContentId)!.order, entry.get(e.targetContentId)!.order])).sort((a,b) => a-b)
      await expect.poll(() => selectedBlocks(page)).toEqual(endpoints)
      await expect.poll(() => drawnEdges(page)).toEqual(edges.filter(e => themeIds.has(e.id)).map(e => e.id))
      const region = page.locator('.SessionSpiral g[role=button]').filter({has:page.getByText(pinned!, {exact:true})}).first()
      await expect(region.locator(':scope > path')).toHaveAttribute('fill-opacity', '0.8')
      await theme.click()
      await expect(radio).toBeChecked()
      await expect.poll(() => selectedBlocks(page)).toEqual([])
      await radio.click()
      await radio.click()

      // In a highlighted session, only a block containing the selected clash can take focus.
      const mixed = sessions.find(bs => bs.some(b => b.names.includes(clash)) && bs.some(b => !b.names.includes(clash)))!
      const off = mixed.filter(b => !b.names.includes(clash)).sort((a,b) => b.count-a.count)[0]
      await pointAt(page,page.locator('.BlockArc').nth(off.order))
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual(matched.map(b => b.order))
      const on = mixed.filter(b => b.names.includes(clash)).sort((a,b) => b.count-a.count)[0]
      await pointAt(page,page.locator('.BlockArc').nth(on.order))
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual([on.order])
      await expect(page.locator('#BlockCard' + on.order)).toHaveCSS('outline-width','2px')
      // Edge handlers only change hover width. A click bubbles to the SVG reset.
      await pointAt(page, drawn.first())
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual([])
      await expect.poll(() => drawnEdges(page)).toEqual(edges.map(e => e.id))
    })

    test('native legend radio navigation, chord toggles and independently pinned themes', async ({page}) => {
      const radios = page.locator('#LegendForClashPoints input[name="accordion"]')
      await radios.first().focus()
      await page.keyboard.press('Space')
      await expect(radios.first()).toBeChecked()
      await page.keyboard.press('ArrowDown')
      await expect(radios.nth(1)).toBeChecked()
      await expect.poll(() => selectedBlocks(page)).toEqual(blocks.filter(b => b.names.includes(clashes[1])).map(b => b.order))
      await radios.nth(1).click()

      const firstTheme = graphs[sessions[0].flatMap(b => b.clashPoints).find((r): r is number => typeof r === 'number')!]
      const region = page.locator('#SessionSpirals [role=button]').first()
      const texts = region.locator('textPath')
      await pointAt(page, texts.first())
      await park(page)
      await expect(region.locator(':scope > path')).toHaveAttribute('fill-opacity','0.8')
      const pinnedEdges = new Set(graphs.filter(g => g.theme.content === firstTheme.theme.content).flatMap(g => g.edgesId))
      await expect.poll(() => drawnEdges(page)).toEqual(edges.filter(e => pinnedEdges.has(e.id)).map(e => e.id))
      // Aim inside the band. A path-length midpoint lies on its perimeter
      // and can fall into an adjacent narrow band when the pointer is rounded.
      const candidates = sessions.flatMap((bs, session) => {
        const occurrences = bs.flatMap(b => b.names).filter(n => clashes.includes(n))
        let outer = config.a0
        return clashes.flatMap(clash => {
          const width = 40 * occurrences.filter(n => n === clash).length / occurrences.length
          const radial = outer - width / 2
          outer -= width
          return clash !== firstTheme.flashpoint && width ? [{clash, width, radial, session}] : []
        })
      }).sort((a,b) => b.width-a.width)
      const {clash: other, session, radial} = candidates[0]
      const node = page.locator('#NodesInSession' + session + ' path').and(page.getByLabel(other,{exact:true})).first()
      const theta = (config.thetaStart[session] + config.thetaEnd[session]) / 2
      const radi = radial + config.b * theta
      const xy = [config.x0 + Math.sin(theta)*radi, config.y0 - Math.cos(theta)*radi]
      async function clickNode() {
        const pt = await node.evaluate((el, [x,y]) => {
          const p = new DOMPoint(x,y).matrixTransform((el as SVGPathElement).getScreenCTM()!)
          const hit = document.elementFromPoint(Math.round(p.x), Math.round(p.y))
          return {x: Math.round(p.x), y: Math.round(p.y), hit: hit === el}
        }, xy)
        expect(pt.hit).toBe(true)
        await page.mouse.click(pt.x, pt.y)
      }
      await clickNode()
      await park(page)
      await expect(node).toHaveAttribute('fill',colors[clashes.indexOf(other)])
      await expect(region.locator(':scope > path')).toHaveAttribute('fill','#ddd')
      await expect(region.locator(':scope > path')).toHaveAttribute('fill-opacity','0.8')
      await expect.poll(() => drawnEdges(page)).toEqual(edges.filter(e => pinnedEdges.has(e.id)).map(e => e.id))
      await clickNode()
      // Re-entering a selected chord node leaves its hover state clear after deselection.
      await expect(node).toHaveCSS('opacity','0.9')
      await park(page)
      await expect.poll(() => drawnEdges(page)).toEqual(edges.map(e => e.id))
      await expect(region.locator(':scope > path')).toHaveAttribute('fill-opacity','0.2')
      await pointAt(page,texts.first())
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual([])
      // A non-pinned chord applies the full clash graph, then its second click releases it.
      await clickNode()
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual(blocks.filter(b => b.names.includes(other)).map(b => b.order))
      await clickNode()
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual([])
    })

    test('spiral hover masks, session to turn to block and restoring the session on the fourth click', async ({page}) => {
      const multi = sessions.filter(bs => bs.length > 1).sort((a,b) =>
        unique(b.map(v => v.turnOrder)).length - unique(a.map(v => v.turnOrder)).length)[0]
      const multiBlockTurns = multi.filter(b => multi.some(p => p.order !== b.order && p.turnOrder === b.turnOrder))
      const pick = [...multiBlockTurns].sort((a,b) => b.count-a.count)[0]
      const turn = multi.filter(b => b.turnOrder === pick.turnOrder)
      const mark = page.locator('.BlockArc').nth(pick.order)
      const sessionLayer = page.locator('.SessionInteractionSpiral').nth(pick.sessionOrder)
      await pointAt(page,mark,'hover')
      await expect(mark).toHaveAttribute('stroke-width','22')
      await expect(sessionLayer.locator(':scope > path')).toHaveAttribute('opacity','0.2')
      await park(page)
      await expect(sessionLayer.locator(':scope > path')).toHaveAttribute('opacity','0.3')

      await pointAt(page,mark)
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual(multi.map(b => b.order))
      await pointAt(page,mark,'hover')
      // Entering the selected turn highlights the turn before its individual blocks.
      await expect(mark).toHaveAttribute('stroke-width','26')
      const hoveredTurn = mark.locator('xpath=ancestor::*[contains(@class,"TurnSpiral")][1]')
      await expect(hoveredTurn.locator(':scope > path')).toHaveAttribute('opacity','0.1')
      const adjacent = page.locator('.BlockArc').nth(turn.find(b => b !== pick)!.order)
      await pointAt(page,adjacent,'hover')
      await expect(adjacent).toHaveAttribute('stroke-width','28')
      await pointAt(page,mark)
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual(turn.map(b => b.order))
      await pointAt(page,mark)
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual([pick.order])
      const sibling = turn.find(b => b !== pick)!
      const siblingMark = page.locator('.BlockSpiral').nth(sibling.order)
      await expect(siblingMark.locator('.BlockArc')).toHaveAttribute('stroke-width','24')
      await expect(siblingMark.locator('path[pointer-events=none]')).toHaveAttribute('opacity','0.1')
      await pointAt(page,mark)
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual(multi.map(b => b.order))
      const next = sessions.find(bs => bs[0].sessionOrder !== pick.sessionOrder)!
      await pointAt(page,page.locator('.BlockArc').nth([...next].sort((a,b) => b.count-a.count)[0].order))
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual(next.map(b => b.order))
    })

    test('strategy conjunction and retained result, hover-only usage, actionable bars and pies', async ({page}) => {
      const pattern = page.locator('#StrategyView g[role=button]').filter({has:page.locator(':scope > rect')}).last()
      const names = (await pattern.getAttribute('aria-label'))!.split(' + ')
      const expected = blocks.filter(b => names.every(n => b.strategyNames.includes(n))).map(b => b.order)
      await pointAt(page,pattern.locator(':scope > rect'))
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual(expected)
      await expect(pattern.locator(':scope > rect')).toHaveAttribute('stroke-width','2.5')
      await expect(pattern.locator('circle').first()).toHaveAttribute('r','4')
      await pointAt(page,pattern.locator(':scope > rect'))
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual(expected)
      // The header owns a definition tooltip and otherwise bubbles to canvas reset.
      const header = page.locator('#StrategyView rect[id^="strategy"]').first()
      await pointAt(page,header,'hover')
      const definitions: Record<string, {definition: string}> = vocabulary.strategyMap
      await expect(page.getByRole('tooltip')).toContainText(definitions[columns[0]].definition)
      await pointAt(page,header)
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual([])

      const name = columns.find(n => blocks.some(b => b.strategyNames.includes(n)))!
      const bs = sessions.find(bs => bs.some(b => b.strategyNames.includes(name)))!
      const picked = bs.filter(b => b.strategyNames.includes(name)).sort((a,b) => a.groupType-b.groupType)[0]
      const unit = page.locator('[id="Strategy' + name + 'Session' + picked.sessionOrder + 'Usage0"]')
      await pointAt(page,unit,'hover')
      await expect(page.locator('.HighlightedUnits path')).toHaveCount(1)
      await pointAt(page,unit)
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual([picked.order])
      await expect(page.locator('#BlockCard' + picked.order)).toHaveCSS('outline-width','2px')
      const next = sessions[(picked.sessionOrder + 1) % sessions.length]
      const pie = page.locator('#SessionPies > g').nth(next[0].sessionOrder)
      await pointAt(page,pie,'hover')
      await expect(pie).toHaveCSS('filter','none')
      await pointAt(page,pie)
      await park(page)
      await expect(pie).toHaveCSS('filter',/drop-shadow/)
      // Pie writes only session. The previous block arc remains focused alongside new session marks.
      await expect.poll(() => selectedBlocks(page)).toEqual([...next.map(b => b.order), picked.order].sort((a,b) => a-b))
      await expect(page.locator('#ContentView .session-order')).toHaveText('Session ' + (next[0].sessionOrder+1))
      await pointAt(page,pie)
      await park(page)
      await expect.poll(() => selectedBlocks(page)).toEqual([])
      await expect(page.locator('#ContentView .session-order')).toHaveText('Session 1')
    })
  })
}

test('a session without clash annotations renders a gray node that toggles its transcript', async ({ page }) => {
  const id = 'b198af96-8175-427b-98f4-cfc4d14c28ea'
  const file: DiagramData = JSON.parse(readFileSync(new URL('../src/data/debates/' + id + '.json', import.meta.url), 'utf8'))
  // Serve a copy of this debate with one session's clash annotations removed.
  for (const block of file.blocks.filter(block => block.sessionOrder === 1)) block.clashPoints = []
  await page.route(url => url.pathname.includes(id) && /\.(?:js|json)$/.test(url.pathname), route =>
    route.fulfill({ contentType: 'text/javascript', body: 'export default ' + JSON.stringify(file) }))
  await page.goto('/debate/' + id)
  const node = page.locator('#NodesInSession1 path')
  await expect(node).toHaveCount(1)
  await expect(node).toHaveAttribute('fill', '#a19f9f')
  await expect(node).toHaveCSS('opacity', '0.9')
  await pointAt(page, node)
  await expect(page.locator('.session-order')).toHaveText('Session 2')
  await expect(page.locator('#SessionContainer1Content > [id^=BlockCard]')).toHaveCount(file.blocks.filter(b => b.sessionOrder === 1).length)
  await pointAt(page, node)
  await expect(page.locator('.session-order')).toHaveText('Session 1')
})
