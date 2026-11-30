<svelte:options namespace="svg" />
<script lang="ts">
    import type { BlockData } from '../lib/data';
    import type { SessionArc } from './spirals.ts';
    import type { Selection } from '../selection.svelte.ts';
    import { sides, shadow } from './spirals.ts';
    let { arc, view }: { arc: SessionArc; view: Selection } = $props();
    let hoverSession = $state(false);
    let hoverTurn = $state<number | null>(null);
    let hoverBlock = $state<number | null>(null);
    let current = $derived(view.selectedSessionOrder === arc.index);
    let selected = $derived(new Set(view.selectedBlockList.map(block => block.order)));
    let sessionHasSelection = $derived(view.selectedBlockList.some(block => block.sessionOrder === arc.index));

    // Sessions and turns have nested hover targets. Check the prior target
    // so entering an outer group highlights that group first.
    function enteredGroup(event: MouseEvent, selector: string) {
        const group = (event.currentTarget as SVGElement).closest(selector);
        return !(event.relatedTarget instanceof Node) || !group?.contains(event.relatedTarget);
    }
    function drill(event: Event, block: BlockData) {
        event.stopPropagation();
        if (!sessionHasSelection) {
            view.selectSession(arc.index, true);
        } else if (current && view.selectedTurnOrder !== block.turnOrder && !view.selectedClashPoint) {
            view.selectTurn(block.turnOrder);
        } else if (current && view.selectedTurnOrder === block.turnOrder) {
            view.selectBlock(view.selectedBlockOrder === block.order ? null : block.order);
        } else if (view.selectedClashPoint && block.clashPoints.some(c => c.clashPoint === view.selectedClashPoint)) {
            view.selectBlock(block.order);
        }
    }
</script>
<g class="SessionInteractionSpiral cursor-pointer transition-all">
    {#if !current && !view.selectedClashPoint}
        <path d={arc.area} fill="#fefefe" opacity={hoverSession ? .2 : .3} pointer-events="none" />
    {/if}
    <g class="TurnArcs" role="group" onmouseenter={() => hoverSession = !sessionHasSelection}
       onmouseleave={() => hoverSession = false}>
        {#each arc.turns as turn}
            {@const currentTurn = view.selectedTurnOrder === turn.order}
            <g class="TurnSpiral transition-all">
                {#if current && !currentTurn}
                    <path d={turn.area} fill="#fefefe" opacity={hoverTurn === turn.order ? .1 : .2} pointer-events="none" />
                {/if}
                <g class="BlockArcs" role="group" onmouseenter={event => {
                    if (!sessionHasSelection && enteredGroup(event, '.TurnArcs')) return;
                    if (current && !currentTurn && !view.selectedClashPoint) hoverTurn = turn.order;
                }}
                   onmouseleave={() => hoverTurn = null}>
                    {#each turn.blocks as item}
                        {@const block = item.block}
                        {@const highlight = selected.has(block.order) || (currentTurn && view.selectedBlockOrder === block.order)}
                        {@const hovered = hoverBlock === block.order}
                        {@const width = highlight || hovered ? (highlight && hovered ? 28 : 26)
                            : hoverTurn === turn.order || currentTurn ? 24 : hoverSession || current ? 22 : 20}
                        <g class="BlockSpiral">
                            {#if (currentTurn || view.selectedClashPoint !== null) && !highlight && !hovered}
                                <path d={item.area} fill="#fefefe" opacity={currentTurn ? .1 : .2} pointer-events="none" />
                            {/if}
                            <!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events -->
                            <path class="BlockArc" role="button" aria-label={'Select block ' + (block.order + 1)}
                                d={highlight || hovered || hoverTurn === turn.order ? item.raised : item.path}
                                fill="none" stroke={sides[block.groupType]} stroke-width={width}
                                style:filter={width > 20 ? shadow : undefined}
                                onclick={event => drill(event, block)}
                                onmouseenter={event => {
                                    if (!sessionHasSelection && enteredGroup(event, '.TurnArcs')) return;
                                    if (current && !currentTurn && !view.selectedClashPoint && enteredGroup(event, '.BlockArcs')) return;
                                    const eligible = view.selectedClashPoint
                                        ? block.clashPoints.some(c => c.clashPoint === view.selectedClashPoint) : selected.has(block.order);
                                    hoverBlock = eligible && view.selectedBlockOrder !== block.order ? block.order : null;
                                }}
                                onmouseleave={() => hoverBlock = null} />
                        </g>
                    {/each}
                </g>
            </g>
        {/each}
    </g>
</g>
