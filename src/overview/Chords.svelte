<svelte:options namespace="svg" />
<script lang="ts">
    import type { DebateView } from '../lib/data';
    import type { SessionArc, ChordNode } from './spirals.ts';
    import type { Selection } from '../selection.svelte.ts';
    import { chordNodes, chordLinks } from './spirals.ts';
    let { data, arcs, view }: { data: DebateView; arcs: SessionArc[]; view: Selection } = $props();
    let nodes = $derived(chordNodes(data));
    let links = $derived(chordLinks(data, arcs));
    let hovered = $state.raw<ChordNode | null>(null);
    let selected = $derived(new Set(view.selectedEdgeList.map(edge => edge.id)));
    let filtering = $derived(view.selectedClashPoint !== null || view.selectedSessionOrder !== null);
    let color = $derived(data.globalClashPoints.find(c => c.clashPoint === view.selectedClashPoint)?.color);
    function select(e: Event, node: ChordNode, index: number) {
        e.stopPropagation();
        if (!node.clashPoint) {
            view.selectSession(index === view.selectedSessionOrder ? null : index);
            return;
        }
        const next = node.clashPoint === view.selectedClashPoint ? null : node.clashPoint;
        // The chord changes the clash focus while a disagreement remains pinned.
        view.selectChord(next);
    }
</script>
<g id="ChordNodes">
    {#each nodes as session, i}
        <g id={'NodesInSession' + i}>
            {#each session as node}
                {@const active = node.clashPoint === view.selectedClashPoint}
                <!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events -->
                <path class="node cursor-pointer" class:active class:hovered={hovered === node} d={node.path}
                    fill={node.clashPoint && view.selectedClashPoint && !active ? '#ddd' : node.color}
                    role="button" aria-label={node.clashPoint || ('Session ' + (i + 1))}
                    onmouseenter={() => { if (node.clashPoint && !active) hovered = node; }}
                    onmouseleave={() => hovered = null}
                    onclick={e => select(e, node, i)} />
            {/each}
        </g>
    {/each}
</g>
<g id="ChordLinks" fill="none">
    {#each links as link}
        {@const {edge, source, target} = link}
        {@const active = selected.has(edge.id)}
        {#if !filtering || active}
            <g id={'Edge' + edge.id} class="edge transition-all hover:drop-shadow-lg">
                {#if active || source.color === target.color}
                    <path d={link.path} stroke={color || source.color} />
                {:else}
                    <defs>
                        <linearGradient id={'gradientStroke_' + edge.id + '1'} {...link.grad1}>
                            <stop offset="25%" stop-color="#949695" /><stop offset="75%" stop-color={source.color} />
                        </linearGradient>
                        <linearGradient id={'gradientStroke_' + edge.id + '2'} {...link.grad2}>
                            <stop offset="25%" stop-color="#949695" /><stop offset="75%" stop-color={target.color} />
                        </linearGradient>
                    </defs>
                    <path d={link.first} stroke={'url(#gradientStroke_' + edge.id + '1)'} />
                    <path d={link.second} stroke={'url(#gradientStroke_' + edge.id + '2)'} />
                {/if}
                {#if active}
                    <path d={'M' + source.inner + 'L' + source.outer} stroke={color || source.color} />
                    <path d={'M' + target.inner + 'L' + target.outer} stroke={color || target.color} />
                {/if}
            </g>
        {/if}
    {/each}
</g>
<style>
    .edge { stroke-width: 2; opacity: .7; }
    .edge:hover { stroke-width: 4; opacity: 1; }
    .node { opacity: .9; }
    .node.active, .node.hovered { opacity: 1; filter: brightness(1.05) saturate(1.05); }
    .node.hovered:not(.active) { filter: drop-shadow(0 25px 25px rgb(0 0 0 / .15)) brightness(1.05) saturate(1.05); }
</style>
