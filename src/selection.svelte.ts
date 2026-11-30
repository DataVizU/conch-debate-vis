import type { BlockData, ClashPoint, ContentEdge, DebateView } from './lib/data'

interface Focus {
  session: number | null
  turn: number | null
  block: number | null
  clash: string | null
  themes: string[]
  pattern: string[] | null
  blocks: BlockData[]
  edges: ContentEdge[]
  shown: BlockData[]
}

function displayedSession(focus: Focus) {
  return focus.shown.some(block => block.sessionOrder === focus.session)
    ? focus.session
    : focus.shown[0]?.sessionOrder
}

function hasClash(block: BlockData, clash: string | null) {
  return block.clashPoints.some(point => point.clashPoint === clash)
}

export class Selection {
  private focus = $state.raw<Focus>()!
  scrollRequest = $state.raw<{ order: number; sequence: number } | null>(null)

  constructor(private readonly data: DebateView, themes: string[] = []) {
    this.focus = {
      session: null, turn: null, block: null, clash: null, themes, pattern: null,
      blocks: [], edges: [], shown: data.sessions[0]
    }
    this.update({}, true)
  }

  get selectedSessionOrder() { return this.focus.session }
  get selectedTurnOrder() { return this.focus.turn }
  get selectedBlockOrder() { return this.focus.block }
  get selectedClashPoint() { return this.focus.clash }
  get selectedThemeList() { return this.focus.themes }
  get selectedStrategyPattern() { return this.focus.pattern }
  get selectedBlockList() { return this.focus.blocks }
  get selectedEdgeList() { return this.focus.edges }
  get visibleSession() {
    const order = displayedSession(this.focus)
    return order == null ? [] : this.data.sessions[order]
  }

  private scroll(snapshot: Focus, block: BlockData) {
    if (block.sessionOrder === displayedSession(snapshot)) {
      this.scrollRequest = { order: block.order, sequence: (this.scrollRequest?.sequence ?? 0) + 1 }
    }
  }

  // Each pass reads one selection snapshot and applies the accumulated changes together.
  private update(patch: Partial<Focus>, mount = false) {
    const { totalBlockList: all, contentEdge, sessions, flashpointGraphs } = this.data
    let previous = this.focus
    if (!mount && (Object.keys(patch) as (keyof Focus)[]).every(key => previous[key] === patch[key])) return
    let current = { ...previous, ...patch }
    for (;;) {
      const changed = (key: keyof Focus) => mount || current[key] !== previous[key]
      const next: Partial<Focus> = {}

      if (changed('pattern') && current.pattern) {
        const pattern = current.pattern
        next.blocks = all.filter(block => pattern.every(name => block.strategies.includes(name)))
      }

      const pickGraph = (criterion: 'theme' | 'clash') => {
        next.session = next.turn = next.block = null
        const graphs = flashpointGraphs.filter(graph => criterion === 'theme'
          ? current.themes.includes(graph.theme.content) : graph.flashpoint === current.clash)
        const ids = [...new Set(graphs.flatMap(graph => graph.edgesId))]
        if (ids.length) next.edges = ids.map(id => contentEdge[id])
      }
      if (changed('themes')) {
        if (current.themes.length) pickGraph('theme')
        else next.edges = []
      }
      if (changed('clash') && !current.themes.length) {
        if (current.clash) pickGraph('clash')
        else next.edges = []
      }

      if (changed('edges')) {
        let matches: BlockData[] | undefined
        if (current.edges.length && current.themes.length) {
          const ids = new Set(current.edges.flatMap(edge => [edge.sourceContentId, edge.targetContentId]))
          matches = all.filter(block => block.contentIdList.some(id => ids.has(id)))
        } else if (current.edges.length && current.clash && current.session === null) {
          matches = all.filter(block => hasClash(block, current.clash))
        } else if (!current.edges.length && current.block === null && current.turn === null && current.session === null) {
          next.blocks = []
          next.shown = sessions[0]
        }
        if (matches) {
          next.blocks = matches
          const orders = new Set(matches.map(block => block.sessionOrder))
          next.shown = all.filter(block => orders.has(block.sessionOrder))
        }
      }

      if (changed('blocks')) {
        if (current.blocks.length) {
          this.scroll(current, current.blocks[0])
          if (current.session !== null && !current.clash && !current.themes.length) {
            const ids = new Set(current.blocks.flatMap(block => block.contentIdList))
            next.edges = Object.values(contentEdge).filter(edge => ids.has(edge.sourceContentId) || ids.has(edge.targetContentId))
          }
        } else if (current.edges.length) {
          next.edges = []
        }
      }

      if (changed('session')) {
        if (current.session !== null) {
          const session = sessions[current.session]
          next.blocks = current.clash && current.blocks.some(block => block.sessionOrder === current.session)
            ? session.filter(block => hasClash(block, current.clash)) : [...session]
          if (current.clash && !next.blocks.some(block => hasClash(block, current.clash))) {
            next.clash = null
            next.themes = []
          }
          next.shown = session
        } else if (current.clash === null) {
          next.shown = sessions[0]
          next.turn = next.block = null
        }
      }
      if (changed('turn') && current.turn !== null) {
        next.blocks = all.filter(block => block.turnOrder === current.turn)
        if (!current.shown.some(block => block.turnOrder === current.turn)) {
          next.shown = sessions[next.blocks[0].sessionOrder]
        }
      }
      if (changed('block')) {
        if (current.block !== null) {
          const block = all[current.block]
          if (current.clash ? hasClash(block, current.clash) : current.blocks.some(item => item.order === current.block)) {
            this.scroll(current, block)
          } else {
            next.clash = null
            next.shown = sessions[block.sessionOrder]
          }
          next.blocks = [block]
        } else {
          next.blocks = current.clash ? all.filter(block => hasClash(block, current.clash))
            : current.session === null ? [] : [...sessions[current.session]]
        }
      }

      if (!(Object.keys(next) as (keyof Focus)[]).some(key => next[key] !== current[key])) break
      previous = current
      current = { ...current, ...next }
      mount = false
    }
    this.focus = current
  }

  reset() { this.update({ clash: null, session: null, blocks: [], pattern: null, themes: [] }) }
  selectChord(clash: string | null) { this.update({ clash }) }
  selectClash(clash: string | null) { this.update({ clash, themes: [] }) }
  selectThemes(themes: string[]) { this.update({ themes }) }
  selectDisagreement(clash: string | null, themes: string[]) { this.update({ clash, themes }) }

  selectTranscriptPoint(point: ClashPoint) {
    const clash = this.focus.clash === point.clashPoint ? null : point.clashPoint
    const theme = point.theme?.content
    this.selectDisagreement(clash, theme && !this.focus.themes.includes(theme) ? [theme] : [])
  }

  selectSession(session: number | null, clearFocus = false) {
    this.update(clearFocus ? { session, turn: null, block: null } : { session })
  }
  selectTurn(turn: number) { this.update({ turn }) }
  selectBlock(order: number | null) {
    if (order === null) this.update({ block: null })
    else {
      const block = this.data.totalBlockList[order]
      this.update({ block: order, session: block.sessionOrder, turn: block.turnOrder })
    }
  }
  selectPattern(pattern: string[] | null) { this.update({ pattern }) }
}
