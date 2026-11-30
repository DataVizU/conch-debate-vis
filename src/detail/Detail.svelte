<script lang="ts">
  import { tick } from 'svelte'
  import BlockCard from './BlockCard.svelte'
  import type { DebateView } from '../lib/data'
  import type { Selection } from '../selection.svelte.ts'

  let { data, view, english }: { data: DebateView; view: Selection; english: boolean } = $props()
  let scroller = $state<HTMLDivElement>()
  let session = $derived(view.visibleSession)
  let number = $derived(session[0].sessionOrder)
  let sides = $derived(new Set(session.map(b => b.groupType)))
  let color = $derived(sides.size > 1 ? '#a19f9f' : session[0].groupType ? '#757780' : '#cccccc')
  let border = $derived(sides.size > 1 ? color : session[0].groupType ? '#44474d' : '#dbdbdb')

  $effect(() => {
    const request = view.scrollRequest
    const container = scroller
    if (!request || !container) return
    let current = true
    tick().then(() => {
      if (!current) return
      const card = document.getElementById('BlockCard' + request.order)
      if (card && container.contains(card)) {
        container.scrollTo({ top: card.offsetTop - container.offsetTop - 32, behavior: 'smooth' })
      }
    })
    return () => { current = false }
  })
  function toggleSession(event: MouseEvent) {
    event.stopPropagation()
    view.selectSession(view.selectedSessionOrder === number ? null : number)
  }
</script>

<div class="col-span-2 py-4 text-2xl" id="DetailView">
  <div id="ContentView">
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div id={'SessionContainer' + number} class="mb-4 flex h-[1018px] cursor-pointer flex-col bg-[#fbfbfb] pb-6" onclick={toggleSession}>
      <div class="session-order w-full border-b-4 bg-[#fefefe] py-3 text-center font-bold drop-shadow-lg" style:color style:border-color={border}>Session {number + 1}</div>
      <div bind:this={scroller} id={'SessionContainer' + number + 'Content'} class="grid gap-4 overflow-y-auto scroll-smooth p-6 pr-4" style:scrollbar-width="thin">
        {#each session as block (block.order)}
          <BlockCard {block} {view} {english} {data} />
        {/each}
      </div>
    </div>
  </div>
  <div id="LegendView" class="m-6 flex px-2">
    <img class="h-[218px] min-w-0" src="/legend.svg" width="900" height="218" alt="Legend for the process, session and strategy views" />
  </div>
</div>
