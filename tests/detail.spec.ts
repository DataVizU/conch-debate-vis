import { test, expect } from './fixtures.ts'
import type { Page } from '@playwright/test'
import type { FlashpointGraph, StrategyUsage } from '../src/lib/data'
import catalog from '../src/data/debates.json' with { type: 'json' }
import vocabulary from '../src/data/strategies.json' with { type: 'json' }
import { readFileSync } from 'node:fs'

interface SpeechContent {
  id: string
  content: string
  english?: string
  strategyUsage: StrategyUsage[]
}

interface StoredBlock {
  sessionOrder: number
  turnOrder: number
  groupType: number
  debaterOrder: number
  contents: SpeechContent[]
  clashPoints: (number | string)[]
}

interface StoredDebate {
  blocks: StoredBlock[]
  graphs: FlashpointGraph[]
  edges: { id: string; sourceContentId: string; targetContentId: string }[]
  translations: Record<string, string>
}

const definitions: Record<string, { definition: string }> = vocabulary.strategyMap
const methods: Record<string, { definition: string }> = vocabulary.methodMap
const palette = ['#D35758', '#E6744D', '#EDBE59', '#4A9063', '#72B1D2', '#465AB2', '#7D4E9F']

function readDebate(id: string): StoredDebate {
  return JSON.parse(readFileSync(new URL('../src/data/debates/' + id + '.json', import.meta.url), 'utf8'))
}

// Rank clashes by graph count. Each card displays up to five distinct
// (clash, theme) pairs with the speaker's side of each theme.
function expectedCard(block: StoredBlock, index: number, raw: StoredDebate, english: boolean) {
  const translate = (s: string) => english ? raw.translations[s] ?? s : s
  const ranked = new Map<string, number>()
  for (const graph of raw.graphs) ranked.set(graph.flashpoint, (ranked.get(graph.flashpoint) ?? 0) + 1)
  const clashes = [...ranked].sort((a, b) => b[1] - a[1]).map(([name], i) => ({
    term: translate(name), color: palette[i % palette.length],
  }))
  const chips = new Map<string, { id: string; text: string; tips: string[] }>()
  for (const ref of block.clashPoints) {
    const graph = typeof ref === 'number' ? raw.graphs[ref] : undefined
    const title = typeof ref === 'string' ? ref : raw.graphs[ref].flashpoint
    const key = title + (graph?.theme.content ?? '')
    const word = block.groupType ? graph?.conWord : graph?.proWord
    const brief = word?.explain.slice(9) ?? ''
    chips.set(key, {
      id: title,
      text: (translate(title) + (graph ? graph.theme.content + ':' + word?.content : '')).replace(/\s/g, ''),
      tips: graph ? [graph.theme.explain, brief.charAt(0).toUpperCase() + brief.slice(1)] : [],
    })
  }

  return {
    id: 'BlockCard' + index,
    breadcrumb: [`SESSION ${block.sessionOrder + 1}`, `TURN ${block.turnOrder + 1}`, `BLOCK ${index + 1}`],
    debater: 'DEBATER' + (block.groupType ? 'N' : 'A') + (block.debaterOrder + 1),
    chips: [...chips.values()].slice(0, 5).map((chip, i) => ({...chip, id: 'Block' + index + 'Clash_' + chip.id + i})),
    contents: block.contents.map((c, i) => {
      const text = english ? c.english ?? c.content : c.content
      const hits = clashes.flatMap(({ term, color }) => [...text.matchAll(new RegExp(term, 'gi'))].map(match => ({
        at: match.index!, text: match[0], color,
      }))).sort((a, b) => a.at - b.at)
      return {
        id: 'Block' + index + 'Content' + i,
        text,
        hits: hits.map(hit => [hit.text, hit.color.toLowerCase()]),
        labels: c.strategyUsage.filter(s => s.strategy !== 'No Strategy').map(s => [
          s.strategy, definitions[s.strategy].definition, s.approach, s.approach && methods[s.approach].definition,
        ]),
      }
    }),
  }
}

async function renderedCards(page: Page) {
  return page.locator('#ContentView [id^="BlockCard"]').evaluateAll(cards => cards.map(card => {
    const asHex = (color: string) => '#' + (color.match(/\d+/g) ?? []).map(c => Number(c).toString(16).padStart(2, '0')).join('')
    return {
      id: card.id,
      breadcrumb: [...card.querySelectorAll('.breadcrumbs li')].map(li => li.textContent.trim().replace(/\s+/g, ' ')),
      debater: card.firstElementChild?.lastElementChild?.textContent.replace(/\s/g, ''),
      chips: [...card.querySelectorAll('.ClashPointInBlock')].map(chip => ({
        id: chip.id,
        text: chip.textContent.replace(/\s/g, ''),
        tips: [...chip.querySelectorAll<HTMLElement>('[data-tip]')].map(node => node.dataset.tip),
      })),
      contents: [...card.querySelectorAll('.BlockContent')].map(block => ({
        id: block.id,
        text: block.textContent,
        hits: [...block.querySelectorAll('strong')].map(node => [node.textContent, asHex(getComputedStyle(node).color)]),
        labels: [...(block.nextElementSibling?.querySelectorAll<SVGElement>('.strategyAnchor') ?? [])].map(icon => [
          icon.dataset.tipTitle, icon.dataset.tip, icon.nextElementSibling?.getAttribute('data-tip-title'),
          icon.nextElementSibling?.getAttribute('data-tip'),
        ]),
      })),
    }
  }))
}

for (const debate of catalog) {
  test(`all session transcripts match the debate data in RAW and EN: ${debate.englishName}`, async ({ page }) => {
    test.setTimeout(120_000)
    const data = readDebate(debate.id)
    const sessionCount = data.blocks.at(-1)!.sessionOrder + 1
    await page.goto('/debate/' + debate.id)
    for (const english of [true, false]) {
      await page.locator('.language-toggle').setChecked(english)
      for (let i = 0; i < sessionCount; i++) {
        const heading = page.locator('.session-order')
        if (await heading.textContent() !== 'Session ' + (i + 1)) {
          await page.locator('#SessionPies > g').nth(i).click()
        }
        await expect(heading).toHaveText('Session ' + (i + 1))
        const expected = data.blocks.flatMap((b, j) => b.sessionOrder === i ? [expectedCard(b, j, data, english)] : [])
        expect(await renderedCards(page)).toEqual(expected)
      }
    }
  })
}

test('card, chip and session clicks stop propagation and scroll the selected card to the reading margin', async ({ page }) => {
  const debate = catalog[0]
  const data = readDebate(debate.id)
  await page.goto('/debate/' + debate.id)
  const session = page.locator('#SessionContainer1Content')
  await page.locator('#SessionPies > g').nth(1).click()
  await expect(session).toBeVisible()
  // Choose an interior block. Endpoints would clamp to
  // the scroll range and could hide a missing or incorrect margin.
  const orders = data.blocks.flatMap((block, i) => block.sessionOrder === 1 ? [i] : [])
  const target = page.locator('#BlockCard' + orders[Math.floor(orders.length / 2)])
  await page.evaluate(() => {
    const record = () => { document.documentElement.dataset.detailClicks = 'escaped' }
    window.addEventListener('click', record)
  })
  await target.locator('.breadcrumbs').click()
  await page.mouse.move(2, 2)
  await expect(target).toHaveCSS('outline-style', 'solid')
  await expect.poll(() => target.evaluate(card => {
    if (!(card instanceof HTMLElement)) throw Error('Expected an HTML transcript card')
    const parent = card.parentElement!
    return parent.scrollTop - (card.offsetTop - parent.offsetTop - 32)
  })).toBe(0)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)

  await target.locator('.ClashPointInBlock').first().click()
  await page.locator('.session-order').click()
  expect(await page.locator('html').getAttribute('data-detail-clicks')).toBeNull()
})

test('the session panel, legend and annotation tooltip use the expected dimensions', async ({ page }) => {
  await page.goto('/debate/' + catalog[0].id)
  const panel = page.locator('#SessionContainer0')
  await expect(panel).toHaveCSS('height', (1290 - 32 - 240) + 'px')
  const content = page.locator('#Block0Content0')
  await expect(content.locator('../..')).toHaveCSS('max-height', ((1290 - 32 - 240) * .6) + 'px')
  await expect(page.locator('#LegendView img')).toHaveAttribute('width', '900')
  await expect(page.locator('#LegendView img')).toHaveAttribute('height', '218')
  const chip = page.locator('#BlockCard0 .ClashPointInBlock').first()
  const underline = chip.locator('[class*="opacity-30"]').first()
  await expect(underline).toHaveCSS('opacity', '0.3')
  await chip.hover()
  const bar = chip.locator('span.h-0\\.5')
  await expect(bar).toHaveCSS('opacity', '1')
  await page.mouse.move(2, 2)
  await expect(bar).toHaveCSS('opacity', '0.3')
  const title = chip.locator('strong')
  await title.hover()
  const tip = page.getByRole('tooltip')
  await expect(tip).toHaveText((await title.getAttribute('data-tip'))!)
  await expect(tip).toHaveCSS('max-width', 2250 / 4 + 'px')
  await expect(tip).toHaveCSS('border-radius', '24px')
  await page.keyboard.press('Escape')
  await expect(tip).toBeVisible()
  await page.mouse.move(2, 2)
  await expect(tip).toBeHidden()
})

test('themed chips select edge endpoints and bare chips select all blocks containing the clash', async ({ page }) => {
  for (const debate of [catalog[0], catalog[1]]) {
    const raw = readDebate(debate.id)
    const ref = raw.blocks[0].clashPoints[0]
    const graph = typeof ref === 'number' ? raw.graphs[ref] : undefined
    const clash = graph?.flashpoint ?? ref
    await page.goto('/debate/' + debate.id)
    const chip = page.locator('#BlockCard0 .ClashPointInBlock').first()
    await chip.click()
    await page.mouse.move(2, 2)

    const ids = new Set(raw.graphs.filter(g => g.theme.content === graph?.theme.content).flatMap(g => g.edgesId))
    const endpoints = new Set(raw.edges.filter(edge => ids.has(edge.id)).flatMap(edge => [edge.sourceContentId, edge.targetContentId]))
    const hasClash = (b: StoredBlock) => b.clashPoints.some(p => (typeof p === 'number' ? raw.graphs[p].flashpoint : p) === clash)
    const matches = raw.blocks.flatMap((b, i) => (graph ? b.contents.some(c => endpoints.has(c.id)) : hasClash(b)) ? [i] : [])
    const firstSession = raw.blocks[matches[0]].sessionOrder
    await expect(page.locator('.session-order')).toHaveText('Session ' + (firstSession + 1))
    await expect.poll(() => page.locator('.BlockArc').evaluateAll(arcs => arcs.flatMap((arc, i) =>
      Number(arc.getAttribute('stroke-width')) === 26 ? [i] : []))).toEqual(matches)

    const outlined = raw.blocks.flatMap((b, i) => b.sessionOrder === firstSession && hasClash(b) ? ['BlockCard' + i] : [])
    await expect.poll(() => page.locator('#ContentView [id^="BlockCard"]').evaluateAll(cards =>
      cards.filter(c => c instanceof HTMLElement && c.style.outlineWidth === '2px').map(c => c.id)
    )).toEqual(outlined)
    await chip.click()
    await page.mouse.move(2, 2)
    await expect(page.locator('.BlockArc[stroke-width="26"]')).toHaveCount(0)
    await expect(page.locator('.session-order')).toHaveText('Session 1')
  }
})

test('Tab and PageDown retain the native scroll-container path through the housing transcript', async ({ page }) => {
  await page.goto('/debate/' + catalog[1].id)
  const panel = page.locator('#DetailView')
  await expect(panel.locator('#BlockCard2')).toBeVisible()
  // Sentinels isolate the native tab order of the transcript from the rest of the page.
  await expect(panel.locator('button, a[href], input, [tabindex]')).toHaveCount(0)
  await panel.evaluate(node => {
    const before = document.createElement('button')
    const after = document.createElement('button')
    before.id = 'before-transcript'
    after.id = 'after-transcript'
    for (const el of [before, after]) el.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px'
    node.before(before)
    node.after(after)
    before.focus()
  })
  await page.keyboard.press('Tab')
  const speech = page.locator('#BlockCard2 > div').last()
  await expect(speech).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('.BlockArc[stroke-width="26"]')).toHaveCount(0)
  const session = page.locator('#SessionContainer0Content')
  const before = await session.evaluate(el => el.scrollTop)
  await page.keyboard.press('PageDown')
  await expect.poll(() => session.evaluate(el => el.scrollTop)).toBeGreaterThan(before)
  await expect(speech).toBeFocused()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await page.keyboard.press('Tab')
  await expect(page.locator('#after-transcript')).toBeFocused()
})

test('a nested speech retains its reading position through card, language and topic updates', async ({ page }) => {
  await page.goto('/debate/' + catalog[2].id)
  const card = page.locator('#BlockCard2')
  const speech = card.locator(':scope > div').last()
  await speech.scrollIntoViewIfNeeded()
  const bounds = await speech.boundingBox()
  if (!bounds) throw Error('Expected the long speech in the first session')
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + 100)
  await page.mouse.wheel(0, 172)
  const offset = () => speech.evaluate(el => el.scrollTop)
  await expect.poll(offset).toBe(172)
  const entries = [
    card.locator('.breadcrumbs'),
    page.locator('#BlockCard3 .breadcrumbs'),
    page.locator('.language-toggle'),
    card.locator('.ClashPointInBlock').first(),
  ]
  for (const control of entries) {
    await control.click()
    await expect.poll(offset).toBe(172)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  }
})

test('the new session exposes its strategy and approach definitions on both direct and previously hovered drill-in paths', async ({ page }) => {
  const debate = catalog[1]
  const debateData = readDebate(debate.id)
  const block = debateData.blocks.find(b => b.contents.some(c => c.strategyUsage.some(s => s.strategy !== 'No Strategy')))!
  const usage = block.contents.flatMap(c => c.strategyUsage).find(s => s.strategy !== 'No Strategy')!
  if (!usage.approach) throw Error('Expected a strategy with a named approach')
  const tip = page.getByRole('tooltip')

  for (const visitOldAnchor of [false, true]) {
    await page.goto('/debate/' + debate.id)
    if (visitOldAnchor) {
      const word = page.locator('#BlockCard1 .ClashPointInBlock').first().locator('strong + span')
      await word.hover()
      await expect(tip).toHaveText((await word.getAttribute('data-tip'))!)
      await page.mouse.move(2, 2)
      await expect(tip).toBeHidden()
    }
    await page.locator('#SessionPies > g').nth(block.sessionOrder).click()
    const icon = page.locator('#ContentView .strategyAnchor').first()
    // Center the card within the transcript to finish any drill-in smooth scroll
    // before exercising its pointer anchors.
    await icon.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await icon.hover()
    await expect(tip).toContainText(usage.strategy + ':')
    await expect(tip).toContainText(definitions[usage.strategy].definition)
    await expect(tip.locator('.tip-arrow')).toHaveAttribute('data-placement', 'top')
    const method = icon.locator('+ span')
    await method.hover()
    await expect(tip).toContainText(usage.approach + ':')
    await expect(tip).toContainText(methods[usage.approach].definition)
    await expect(method).toHaveAttribute('data-tip-place', 'bottom')
    // The preferred placement overflows this card's right edge, so the tooltip flips left.
    await expect(tip.locator('.tip-arrow')).toHaveAttribute('data-placement', 'left')
  }
})
