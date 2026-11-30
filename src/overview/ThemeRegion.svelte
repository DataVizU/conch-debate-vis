<svelte:options namespace="svg" />
<script lang="ts">
    import type { ParallelSpiralsConfig } from '../lib/data';
    import type { ThemeRegionData } from './themes.ts';
    import type { Selection } from '../selection.svelte.ts';
    import { onMount } from 'svelte';
    import { line, point as coordinate, sides } from './spirals.ts';
    import { glyphs } from './themes.ts';

    let { region, config, view }: { region: ThemeRegionData; config: ParallelSpiralsConfig; view: Selection } = $props();
    let fontSize = $state(12);
    let textHeight = $state(14);
    let point = $derived(region.point);
    let selected = $derived(view.selectedClashPoint !== null);
    let matches = $derived(view.selectedClashPoint === point.clashPoint);
    let active = $derived(selected && (view.selectedThemeList.length
        ? view.selectedThemeList.includes(point.theme.content) : matches));
    let color = $derived(active ? 'black' : region.color);
    let labels = $derived([point.theme.content, `${point.proWord.content} | ${point.conWord.content}`]);
    let tip = $derived([
        'Theme: ' + labels[0],
        'Affirmative Viewpoint: ' + point.proWord.content,
        'Negative Viewpoint: ' + point.conWord.content,
        ...(region.strategies.length ? ['Strategies:', ...region.strategies.map(s => (glyphs[s] || '?') + ' ' + s)] : [])
    ].join('\n'));

    function sizeText() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.style.cssText = 'position:absolute;visibility:hidden;width:0;height:0';
        const measure = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        measure.textContent = labels[0].length > labels[1].length ? labels[0] : labels[1];
        measure.setAttribute('font-size', '1');
        svg.appendChild(measure);
        document.querySelector('#Overview')?.appendChild(svg);
        const bounds = measure.getBBox();
        const p = coordinate(config, region.outer, region.left);
        const last = region.left + (Math.ceil((region.right - region.left) / .001) - 1) * .001;
        const q = coordinate(config, region.outer, last);
        const width = Math.hypot(q[0] - p[0], q[1] - p[1]);
        fontSize = Math.floor(Math.min(16, width * .85 / bounds.width, (region.outer - region.inner) * .425 / bounds.height));
        measure.textContent = point.theme.content;
        measure.setAttribute('font-size', String(fontSize));
        textHeight = measure.getBBox().height;
        svg.remove();
    }
    onMount(() => {
        let alive = true;
        sizeText();
        document.fonts.ready.then(() => { if (alive) sizeText(); });
        return () => { alive = false; };
    });

    let paths = $derived([0, .8, 1.5].map(spacing =>
        line(config, region.outer - 4 - textHeight * spacing, region.left, region.right, region.flip)));
    function toggle(event: Event) {
        event.stopPropagation();
        if (view.selectedThemeList.includes(point.theme.content)) {
            view.selectDisagreement(null, []);
        } else {
            view.selectDisagreement(point.clashPoint, [point.theme.content]);
        }
    }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events -->
<g role="button" aria-label={labels[0]} class="cursor-pointer"
   onclick={toggle}>
    <path d={region.path} fill={selected && !matches ? '#ddd' : region.color}
        fill-opacity={active ? .8 : .2} stroke={selected ? '#ddd' : region.color} />
    <defs>
        {#each paths as path, i}
            <path id={region.id + '-' + i} d={path} />
        {/each}
    </defs>
    <g pointer-events="all" dominant-baseline={region.flip ? 'auto' : 'hanging'}
       text-anchor={region.flip ? 'end' : 'start'}>
        <text data-tip={tip} data-tip-place="top" fill={color} font-size={fontSize}>
            <textPath href={'#' + region.id + '-0'} startOffset={region.flip ? '97.5%' : '2.5%'}>{labels[0]}</textPath>
        </text>
        <text data-tip={tip} data-tip-place="top" font-size={fontSize * .85}>
            <textPath href={'#' + region.id + '-1'} startOffset={region.flip ? '97.5%' : '2.5%'}><tspan stroke-width={fontSize * .04} stroke={color} fill={sides[0]}>{point.proWord.content}</tspan><tspan>{' | '}</tspan><tspan stroke-width={fontSize * .04} stroke={color} fill={sides[1]}>{point.conWord.content}</tspan></textPath>
        </text>
        <text data-tip={tip} data-tip-place="top" font-size="12" font-family="'Noto Sans', icomoon" font-weight="900" stroke="black" stroke-width=".25">
            <textPath href={'#' + region.id + '-2'} startOffset={region.flip ? '97.5%' : '2.5%'}>{region.strategies.map(s => glyphs[s] || '?').join(' ')}</textPath>
        </text>
    </g>
</g>

<style>
    @font-face {
        font-family: icomoon;
        src: url('./icomoon.woff') format('woff');
        font-style: normal;
        font-weight: normal;
    }
</style>
