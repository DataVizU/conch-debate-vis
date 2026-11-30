<script lang="ts">
  import { untrack } from 'svelte'
  import { debates, type DebateSummary, type DebateView } from './lib/data'
  import Overview from './overview/Overview.svelte'
  import Detail from './detail/Detail.svelte'
  import Tooltip from './detail/Tooltip.svelte'
  import { Selection } from './selection.svelte'
  interface Props {
    data: DebateView
    english: boolean
    themeStore: { selected: string[] }
    onlanguage: () => void
  }
  let { data, english, themeStore, onlanguage }: Props = $props()
  const view = untrack(() => new Selection(data, themeStore.selected))
  $effect(() => { themeStore.selected = view.selectedThemeList })
  let menuOpen = $state(false)
  const displayName = (d: DebateSummary) => english ? d.englishName : d.name
</script>

<svelte:head><meta name="description" content="Visualize debate content and strategies" /></svelte:head>
<main class="debate m-2 border-2">
  <div class="flex w-full items-center justify-between border-b-2 px-8 py-2 debate-header">
    <h1 class="flex-none text-2xl"><i>Conch</i>:&nbsp;<u>Co</u>mpetitive Debate A<u>n</u>alysis via Visualizing&nbsp;<u>C</u>lash Points and&nbsp;<u>H</u>ierarchical Strategies</h1>
    <div class="flex gap-2">
      <div class="relative flex-1" onfocusin={() => menuOpen = true} onfocusout={e => { if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) menuOpen = false }}>
        <button class="debate-select" aria-expanded={menuOpen} aria-controls="debate-menu">
          <span class="text-lg">{displayName(data.debateInfo)}</span>
          <span class="menu-chevron" aria-hidden="true">&#xe313;</span>
        </button>
        <!-- svelte-ignore a11y_no_noninteractive_tabindex (the menu receives keyboard focus before its links) -->
        <ul id="debate-menu" tabindex="0" class="debate-options" class:open={menuOpen} inert={!menuOpen}>
          {#each debates as d (d.id)}<li><a href={'/debate/' + d.id}>{displayName(d)}</a></li>{/each}
        </ul>
      </div>
      <label class="flex h-fit cursor-pointer items-center gap-2 px-1 py-2 text-sm font-bold">
        RAW <input type="checkbox" aria-label="English translation" class="language-toggle" checked={english} onchange={onlanguage} /> EN
      </label>
    </div>
  </div>
  <div data-route-page class="grid h-[1290px] w-[2250px] grid-cols-5 text-gray-700">
    <Overview {data} {view} {english}/>
    <Detail {data} {view} {english}/>
  </div>
  <Tooltip />
</main>
