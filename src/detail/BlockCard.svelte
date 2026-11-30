<script lang="ts">
  import StrategyIcon from './StrategyIcon.svelte'
  import type { BlockData, ClashPoint, DebateView } from '../lib/data'
  import type { Selection } from '../selection.svelte.ts'

  interface Props {
    block: BlockData
    data: DebateView
    view: Selection
    english: boolean
  }
  let { block, data, view, english }: Props = $props()
  let hoverOrder = $state<number | null>(null)
  let highlighted = $derived(view.selectedBlockOrder === block.order || (
    view.selectedBlockOrder === null && view.selectedClashPoint !== null &&
    block.clashPoints.some(p => p.clashPoint === view.selectedClashPoint)))
  let side = $derived(block.groupType)
  let pointColor = $derived(side ? '#757780' : '#cccccc')
  let sideColor = $derived(side ? '#44474d' : '#dbdbdb')
  let points = $derived([...new Map(block.clashPoints.map(p => [p.clashPoint + (p.theme?.content ?? ''), p])).values()].slice(0, 5))
  let clashPatterns = $derived(data.globalClashPoints.map(clash => ({
    pattern: new RegExp('(' + translate(clash.clashPoint) + ')', 'gi'),
    color: clash.color
  })))
  function translate(text: string) { return english ? data.translate(text) : text }
  function selectCard(event: MouseEvent) {
    event.stopPropagation()
    // Clicking the focused card again leaves its reading position intact.
    if (view.selectedSessionOrder !== block.sessionOrder || view.selectedTurnOrder !== block.turnOrder || view.selectedBlockOrder !== block.order) {
      view.selectBlock(block.order)
    }
  }
  // Omit the nine-character side prefix when displaying the viewpoint.
  function viewpointLabel(explanation: string) {
    const label = explanation.slice(9)
    return label.charAt(0).toUpperCase() + label.slice(1)
  }
  function hoverChip(point: ClashPoint, index: number) {
    const pinned = point.theme
      ? view.selectedThemeList.includes(point.theme.content)
      : view.selectedClashPoint === point.clashPoint && !view.selectedThemeList.length
    if (!pinned) hoverOrder = index
  }
  // Apply clash expressions in order, keeping the content as text.
  function highlightContent(text: string) {
    return clashPatterns.reduce<{ text: string; color?: string }[]>((segments, { pattern, color }) =>
      segments.flatMap(segment => segment.text.split(pattern).map((part, i) => ({
        text: part,
        color: i % 2 ? color : segment.color
      }))), [{ text }])
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (keyboard focus stays with the scroll container) -->
<div id={'BlockCard' + block.order}
  class="group/outer flex cursor-pointer flex-col gap-0 rounded-2xl px-8 py-4 text-xl transition-all hover:drop-shadow-xl {highlighted ? 'hover:translate-y-1' : 'hover:-translate-y-1'}"
  style:background-color={highlighted ? (side ? '#cbcbd0' : '#f7f7f7') : (side ? '#bebec2' : '#ededed')}
  style:outline={highlighted ? '2px solid ' + sideColor : ''}
  onclick={selectCard}>
  <div class="my-1 flex items-center justify-between text-base">
    <div>
      <div class="breadcrumbs" style:color={highlighted ? pointColor : '#6b7280'} style:font-weight={highlighted ? 400 : 300}>
        <ul>
          <li>SESSION&ensp;{block.sessionOrder + 1}</li>
          <li>TURN&ensp;{block.turnOrder + 1}</li>
          <li>BLOCK&ensp;{block.order + 1}</li>
        </ul>
      </div>
      {#if !highlighted}<div class="h-1 w-0.5 rounded-xl opacity-0 transition-all group-hover/outer:w-full group-hover/outer:opacity-100" style:background-color={pointColor}></div>{/if}
    </div>
    <div class="flex items-center rounded-full border-current pl-2" style:border-width={highlighted ? 0 : '1px'} style:color={highlighted && side ? '#fefefe' : '#6b7280'} style:background-color={highlighted ? (side ? pointColor : sideColor) : 'transparent'}>
      DEBATER&ensp;<span class="ml-1 flex size-7 items-center justify-center rounded-full" style:background-color={highlighted ? '#fefefe' : pointColor} style:color={highlighted || !side ? '#6b7280' : '#fefefe'}>{side ? 'N' : 'A'}{block.debater.debaterOrder + 1}</span>
    </div>
  </div>
  {#if points.length}
    <div class="ClashPoints my-2 flex">
      {#each points as point, i}
        {@const color = data.globalClashPoints.find(c => c.clashPoint === point.clashPoint)?.color}
        {@const word = side ? point.conWord : point.proWord}
        {@const selected = view.selectedClashPoint === point.clashPoint && (!view.selectedThemeList.length || !point.theme || view.selectedThemeList.includes(point.theme.content))}
        {@const active = selected || (hoverOrder === i && color !== undefined)}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <div id={'Block' + block.order + 'Clash_' + point.clashPoint + i} class="ClashPointInBlock group mr-2 mb-1 inline-block rounded-3xl bg-white p-0 text-left capitalize transition-all" onmouseenter={() => hoverChip(point, i)} onmouseleave={() => hoverOrder = null} onclick={e => { e.stopPropagation(); view.selectTranscriptPoint(point) }}>
          <span class="flex size-full flex-col items-center justify-center rounded-lg px-3 py-1 text-gray-500 hover:shadow-md" class:shadow-md={active} style:color style:background-color={color && color + '44'}>
            <span class="text-sm font-semibold">{translate(point.clashPoint)}</span>
            {#if point.theme && word}
              <span class="w-full text-xs">
                <span class="my-0.5 block h-0.5 rounded-xl transition-all group-hover:opacity-100" class:opacity-30={!active} style:background-color={color}></span>
                <strong class="mr-2" data-tip-small data-tip={point.theme.explain}>{point.theme.content}:</strong><span data-tip-small data-tip={viewpointLabel(word.explain)}>{word.content}</span>
              </span>
            {/if}
          </span>
        </div>
      {/each}
    </div>
  {/if}
  <div class="w-full overflow-y-auto overscroll-x-none scroll-smooth px-1 text-base" style:scrollbar-width="thin">
    {#each block.contents as entry, i}
      <div style:max-height="610.8px">
        <div class="ContentDiv my-1">
          <div class="BlockContent" id={'Block' + block.order + 'Content' + i}>
            {#each highlightContent(translate(entry.content)) as segment}{#if segment.color}<strong style:color={segment.color}>{segment.text}</strong>{:else}{segment.text}{/if}{/each}
          </div>
          <div class="pb-4">
            {#each entry.strategyUsage.filter(s => s.strategy !== 'No Strategy') as s}
              <div class="mt-2 flex justify-end">
                <div class="flex items-center justify-center rounded-full border bg-white px-2 text-gray-500">
                  <svg class="strategyAnchor" width="24" height="24" data-tip-definition data-tip-title={s.strategy} data-tip={data.strategyMap[s.strategy]?.definition}>
                    <StrategyIcon name={s.strategy} transform="scale(0.3870967741935484)" stroke="#333333" strokeWidth={5} />
                  </svg>
                  <span class="ml-2 px-2 text-lg text-[#333333]" style:font-weight={highlighted ? 400 : 300} data-tip-place="bottom" data-tip-definition data-tip-title={s.approach} data-tip={s.approach ? data.methodMap[s.approach]?.definition : undefined}>{s.approach ?? ''}</span>
                </div>
              </div>
            {/each}
          </div>
        </div>
      </div>
    {/each}
  </div>
</div>
