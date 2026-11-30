<script lang="ts">
    import type { DebateView, Clash } from '../lib/data';
    import type { Selection } from '../selection.svelte.ts';
    import { sessionArcs, sides } from './spirals.ts';
    import { uniqueThemes, themeRegions } from './themes.ts';
    import ThemeRegion from './ThemeRegion.svelte';
    import SessionArcs from './SessionArcs.svelte';
    import Chords from './Chords.svelte';
    import StrategyView from './StrategyView.svelte';

    let { data, view, english }: {data: DebateView; view: Selection; english: boolean} = $props();
    let arcs = $derived(sessionArcs(data));
    let regions = $derived(data.sessions.map((_, i) => themeRegions(data, i)));
    let themes = $derived(uniqueThemes(data.totalBlockList));
    function toggleClash(clash: Clash) {
        view.selectClash(view.selectedClashPoint === clash.clashPoint ? null : clash.clashPoint);
    }
    function sideLabel(value: string) {
        return english ? data.translate(value) : value;
    }
</script>

<div id="Overview" class="col-span-3 h-full pl-4 overflow-hidden relative">
    <div id="MainVisualizaion" class="absolute top-14 ml-4">
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <svg width="1268" height="1290" aria-label="Debate overview" onclick={() => view.reset()}>
            <g id="SessionSpirals">
                {#each arcs as arc, i}
                    <g class="SessionSpiral cursor-pointer transition-all">
                        <path d={arc.area} fill="#ddd" opacity=".5" />
                        {#each regions[i] as region (region)}
                            <ThemeRegion {region} config={data.parallelSpiralsConfig} {view} />
                        {/each}
                    </g>
                {/each}
            </g>
            <Chords {data} {arcs} {view} />
            {#each arcs as arc}<SessionArcs {arc} {view} />{/each}
            <StrategyView {data} {view} />
        </svg>
    </div>
    <div class="side-legend stats border my-2 rounded-xl p-2">
        <div>
            {#each [data.debateInfo.affirmative, data.debateInfo.negative] as side, i}
                <div class="stat-desc flex" class:mb-2={i === 0}>
                    <div class="w-4 h-4 rounded-full mr-2" style:background-color={sides[i]}></div>
                    <span class="font-bold">{i === 0 ? 'Affirmative' : 'Negative'} Side</span>:&nbsp;{sideLabel(side)}
                </div>
            {/each}
        </div>
    </div>
    <div id="LegendForClashPoints" class="absolute">
        {#each data.globalClashPoints as clash}
            {@const expanded = view.selectedClashPoint === clash.clashPoint}
            <div class="clash">
                <input type="radio" name="accordion" aria-label={sideLabel(clash.clashPoint)} checked={expanded}
                    onclick={() => toggleClash(clash)} />
                <div class="clash-title flex items-center gap-x-4 w-full py-2 text-sm">
                    <span class="swatch" style:background-color={clash.color}></span>
                    <span>{sideLabel(clash.clashPoint)}</span>
                </div>
                <div class="reveal" class:expanded inert={!expanded}>
                    <div class="clip"><div class="clash-details text-sm">
                        {#each themes.filter(point => point.clashPoint === clash.clashPoint) as point}
                            {@const name = point.theme.content}
                            {@const open = view.selectedThemeList.includes(name)}
                            <div class="theme-detail bg-base-200">
                                <input type="radio" name={'accordion-' + clash.clashPoint} aria-label={name}
                                    checked={open} onclick={() => view.selectThemes(open ? [] : [name])} />
                                <div class="theme-title w-full py-2 text-left" class:font-bold={open}>{name}</div>
                                <div class="reveal" class:expanded={open} inert={!open}>
                                    <div class="clip"><div class="explanation text-xs">
                                        <p class="py-2">{point.theme.explain}</p>
                                        <p><strong>(Aff)&nbsp;{point.proWord.content}</strong>:&nbsp;{point.proWord.explain.replace('Pro side ', '').replace('Pro ', '')}</p>
                                        <p><strong>(Neg)&nbsp;{point.conWord.content}</strong>:&nbsp;{point.conWord.explain.replace('Con side ', '').replace('Con ', '')}</p>
                                    </div></div>
                                </div>
                            </div>
                        {/each}
                    </div></div>
                </div>
            </div>
        {/each}
    </div>
</div>

<style>
    .side-legend { display: inline-grid; border-color: #e5e7eb; }
    .stat-desc { font-size: .75rem; line-height: 1rem; white-space: nowrap; color: oklch(20% 0 0 / .6); }
    #LegendForClashPoints { left: 997.168px; bottom: 32px; width: 302.832px; }
    .clash, .theme-detail { display: grid; }
    .clash-title, .theme-title, input { grid-column: 1; grid-row: 1; }
    input { opacity: 0; z-index: 1; cursor: pointer; width: 100%; height: 100%; }
    input:focus-visible + div { outline: 2px solid currentColor; outline-offset: -2px; }
    .clash-title { padding-left: 1rem; padding-right: 3rem; text-align: left; }
    input:checked + .clash-title { font-weight: 600; }
    .clash-title:has(.swatch:hover) { font-weight: 600; }
    .swatch { width: 38.832px; height: 24px; border-radius: 6px; }
    .swatch:hover, input:checked + .clash-title .swatch { border: 1px solid #333; }
    .clash-details { padding: 0 1rem 1rem; }
    .reveal { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .2s ease-out; }
    .reveal.expanded { grid-template-rows: 1fr; }
    .clip { overflow: hidden; min-height: 0; }
    @media (prefers-reduced-motion: reduce) { .reveal { transition: none; } }
    .theme-detail { border-radius: 3.2px; background: oklch(94.9119% 0 0); }
    .theme-title { padding-left: 1rem; padding-right: 3rem; }
    .explanation { margin-inline: 1rem; padding-bottom: 1rem; box-shadow: inset 0 1px rgb(0 0 0 / .1); }
</style>
