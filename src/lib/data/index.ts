import debates from '../../data/debates.json'
import vocabulary from '../../data/strategies.json'

export { debates }

export interface Viewpoint {
  content: string
  explain: string
}

export interface ClashPoint {
  clashPoint: string
  theme?: Viewpoint
  proWord?: Viewpoint
  conWord?: Viewpoint
}

export interface ClashPointWithTheme extends ClashPoint {
  theme: Viewpoint
  proWord: Viewpoint
  conWord: Viewpoint
}

export interface FlashpointGraph {
  edgesId: string[]
  flashpoint: string
  theme: Viewpoint
  proWord: Viewpoint
  conWord: Viewpoint
}

export interface ContentEdge {
  id: string
  sourceContentId: string
  targetContentId: string
  flashpoints: ClashPoint[]
}

export interface StrategyUsage {
  strategy: string
  approach: string | null
}

export interface ContentToShow {
  content: string
  strategyUsage: StrategyUsage[]
}

export interface DebaterInfo {
  debaterOrder: number
}

export interface BlockData {
  order: number
  sessionOrder: number
  turnOrder: number
  debater: DebaterInfo
  groupType: number
  count: number
  contents: ContentToShow[]
  contentIdList: string[]
  clashPoints: ClashPoint[]
  strategies: string[]
}

export interface Clash {
  clashPoint: string
  flashpointGraphs: FlashpointGraph[]
  color: string
}

export interface ParallelSpiralsConfig {
  x0: number
  y0: number
  b: number
  a0: number
  a: number[]
  r: number[]
  thetaStart: number[]
  thetaEnd: number[]
}

type ClashReference = string | number

interface StoredContent {
  id: string
  content: string
  english?: string
  strategyUsage: StrategyUsage[]
}

interface StoredBlock {
  groupType: number
  sessionOrder: number
  turnOrder: number
  debaterOrder: number
  count: number
  contents: StoredContent[]
  clashPoints: ClashReference[]
}

interface DebateFile {
  affirmative: string
  negative: string
  translations: Record<string, string>
  config: ParallelSpiralsConfig
  graphs: FlashpointGraph[]
  edges: (Omit<ContentEdge, 'flashpoints'> & {flashpoints: ClashReference[]})[]
  blocks: StoredBlock[]
}

export type DebateSummary = (typeof debates)[number]
export interface DebateInfo extends DebateSummary {
  affirmative: string
  negative: string
}

export interface Definition {
  definition: string
}

export interface DebateView {
  debateInfo: DebateInfo
  sessions: BlockData[][]
  totalBlockList: BlockData[]
  contentEdge: Record<string, ContentEdge>
  flashpointGraphs: FlashpointGraph[]
  globalClashPoints: Clash[]
  parallelSpiralsConfig: ParallelSpiralsConfig
  strategyMap: Record<string, Definition>
  methodMap: Record<string, Definition>
  translate: (query: string) => string
}

// Each visualization loads only its own transcript, relationships and fixed geometry.
const files = import.meta.glob<DebateFile>('../../data/debates/*.json', { import: 'default' })
const colors = ['#D35758', '#E6744D', '#EDBE59', '#4A9063', '#72B1D2', '#465AB2', '#7D4E9F']

export async function loadDebate(id: string): Promise<DebateView> {
  const summary = debates.find(debate => debate.id === id)
  if (!summary) throw new Error('Debate not found')

  const file = await files[`../../data/debates/${id}.json`]()
  const translations = new Map(Object.entries(file.translations))
  const grouped = new Map<string, FlashpointGraph[]>()
  const points = file.graphs.map(graph => {
    const group = grouped.get(graph.flashpoint) ?? []
    group.push(graph)
    grouped.set(graph.flashpoint, group)
    return { clashPoint: graph.flashpoint, theme: graph.theme, proWord: graph.proWord, conWord: graph.conWord }
  })
  const resolvePoint = (ref: ClashReference): ClashPoint =>
    typeof ref === 'number' ? points[ref] : { clashPoint: ref }

  const globalClashPoints = Array.from(grouped)
    .sort(([, a], [, b]) => b.length - a.length)
    .map(([clashPoint, flashpointGraphs], index) => ({
      clashPoint, flashpointGraphs, color: colors[index % colors.length],
    }))

  const edges = file.edges.map(edge => ({ ...edge, flashpoints: edge.flashpoints.map(resolvePoint) }))
  const sessions: BlockData[][] = []
  const totalBlockList = file.blocks.map((stored, order) => {
    const { sessionOrder, turnOrder, groupType, debaterOrder, count } = stored
    const contents = stored.contents.map(({ content, english, strategyUsage }) => {
      if (english) translations.set(content, english)
      return { content, strategyUsage }
    })
    const block: BlockData = {
      order, sessionOrder, turnOrder, groupType, count, debater: { debaterOrder },
      contents,
      contentIdList: stored.contents.map(content => content.id),
      clashPoints: stored.clashPoints.map(resolvePoint),
      strategies: contents.flatMap(content => [...new Set(content.strategyUsage.map(usage => usage.strategy))]),
    }
    const session = sessions[sessionOrder] ??= []
    session.push(block)
    return block
  })

  return {
    debateInfo: { ...summary, affirmative: file.affirmative, negative: file.negative },
    sessions, totalBlockList, flashpointGraphs: file.graphs, globalClashPoints,
    contentEdge: Object.fromEntries(edges.map(edge => [edge.id, edge])),
    parallelSpiralsConfig: file.config,
    ...vocabulary,
    translate: query => translations.get(query) ?? query,
  }
}
