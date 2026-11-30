<svelte:options namespace="svg" />
<script lang="ts">
  import type { DebateView } from '../lib/data'
  import type { Selection } from '../selection.svelte.ts'
  import StrategyIcon from '../detail/StrategyIcon.svelte'
  import { strategyLayout, patternHeight, patternIcon, patternPad } from './strategy-layout.ts'

  let { data, view }: { data: DebateView; view: Selection } = $props()
  let chart = $derived(strategyLayout(data))
  let hovered = $state<string | null>(null)
  let selectedOrders = $derived(new Set(view.selectedBlockList.map(b => b.order)))
  let selectedRows = $derived(new Set(view.selectedBlockList.map(b => b.sessionOrder)))
  const sideColor = ['#dbdbdb', '#44474d']
  const unitColor = ['#ededed', '#bebec2']
  const pointColor = ['#cccccc', '#757780']
  const shadow = 'drop-shadow(0 25px 25px rgb(0 0 0 / 0.15))'

  function selectPattern(names: string[]) {
    const active = view.selectedStrategyPattern
    const same = active?.length === names.length && names.every(name => active.includes(name))
    view.selectPattern(same ? null : names)
  }

  function activate(event: Event, action: () => void) {
    event.stopPropagation()
    action()
  }

</script>

<g id="StrategyView">
  {#each chart.rows as row, j}
    {#if row.area}
      <path d={row.area} fill="#e6e6e6" opacity={selectedRows.has(j) ? 0.5 : 0.2} />
    {/if}
  {/each}

  {#each chart.columns as column, i}
    <g id={column.name}>
      <g data-tip-title={column.name} data-tip={data.strategyMap[column.name].definition}>
        <rect id={'strategy' + i + '_' + column.name} x={column.x} y={chart.headY} width={column.width}
          height={chart.headHeight} rx="10" fill="#a19f9f" />
        <StrategyIcon name={column.name} transform={column.iconTransform} stroke="#333333" strokeWidth={5} />
      </g>
      {#each chart.rows as row, j}
        {@const parentId = 'UnitsForStrategy' + column.name + 'InSession' + j}
        <g class="transition-all">
          <rect id={'Strategy' + i + 'Session' + j + 'Area'} x={column.x} y={row.y} width={column.width}
            height={row.height} rx="5" fill="#e6e6e6" opacity={selectedRows.has(j) ? 0.5 : 0.2} />
          <g class="Units cursor-pointer" id={parentId}>
            {#each row.units[i] as unit, k}
              {@const id = 'Strategy' + column.name + 'Session' + j + 'Usage' + k}
              <!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events -->
              <g {id} role="button" aria-label={column.name + ', block ' + (unit.block.order + 1)}
                onmouseenter={() => hovered = id} onmouseleave={() => hovered = null}
                onclick={e => activate(e, () => view.selectBlock(unit.block.order))}>
                <path d={unit.path} fill={unitColor[unit.block.groupType]} stroke="#fefefe" stroke-opacity="0.5" />
              </g>
            {/each}
          </g>
          <g class="HighlightedUnits pointer-events-none" id={'Highlighted' + parentId}>
            {#each row.units[i] as unit, k}
              {#if selectedOrders.has(unit.block.order) || hovered === 'Strategy' + column.name + 'Session' + j + 'Usage' + k}
                <path d={unit.path} fill={sideColor[unit.block.groupType]} stroke={pointColor[unit.block.groupType]} stroke-width="3" />
              {/if}
            {/each}
          </g>
        </g>
      {/each}
    </g>
  {/each}

  {#each chart.rows as row}
    {#each row.labels as label}
      {@const side = label.block.groupType}
      {@const selected = selectedOrders.has(label.block.order)}
      {@const patternSelected = view.selectedStrategyPattern?.every(name => label.names.includes(name))}
      <!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events -->
      <g class="cursor-pointer hover:drop-shadow-lg" role="button" aria-label={label.names.join(' + ')}
        onclick={e => activate(e, () => selectPattern(label.names))}>
        <g class="drop-shadow-xl pointer-events-none" stroke-width={selected ? 3 : 1}>
          <path d={'M' + label.points.join('L') + 'Z'} stroke={pointColor[side]} />
          <path d={label.leader} stroke={pointColor[side]} stroke-dasharray="2" fill="none" />
          {#each label.points as point}
            <circle cx={point[0]} cy={point[1]} r={selected ? 4 : 2} fill={pointColor[side]} />
          {/each}
        </g>
        <rect x={label.x} y={label.y} width={label.width} height={patternHeight} rx="5"
          fill={sideColor[side]} stroke="#fefefe" stroke-width={selected || patternSelected ? 2.5 : label.index ? 1.5 : 0.5}
          style:filter={selected || patternSelected ? shadow : undefined} />
        {#each label.names as name, i}
          {@const x = label.x + patternPad + i * (patternIcon + patternPad)}
          <g class="pointer-events-none">
            <StrategyIcon {name} transform={'translate(' + x + ',' + (label.y + patternPad) + ') scale(' + patternIcon / 62 + ')'}
              stroke={side ? '#dddddd' : '#333333'} strokeWidth={selected ? 8 : 6} />
          </g>
        {/each}
      </g>
    {/each}
  {/each}

  <g id="SessionPies">
    {#each chart.rows as row, j}
      {@const toggle = () => view.selectSession(view.selectedSessionOrder === j ? null : j)}
      <!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events -->
      <g transform={'translate(' + chart.x0 + ',' + row.cy + ')'}
        style:filter={selectedRows.has(j) ? shadow : 'none'}
        class="cursor-pointer" role="button" aria-label={'Session ' + (j + 1)}
        onclick={e => activate(e, toggle)}>
        {#if row.fraction > 0 && row.fraction < 1}
          <g transform={'rotate(' + ((1 - row.fraction) * 180) + ')'}>
            <path d={row.slice} fill={sideColor[0]} />
            <path d={row.rest} fill={sideColor[1]} />
          </g>
        {:else}
          <circle r={row.radius} fill={sideColor[row.fraction === 1 ? 0 : 1]} />
        {/if}
      </g>
    {/each}
  </g>
</g>
