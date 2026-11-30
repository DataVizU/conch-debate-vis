import type { BlockData, ClashPointWithTheme, DebateView } from '../lib/data'
import { band } from './spirals.ts';

export const glyphs: Record<string, string> = {
    'Refutation through Evidence': '\uE000',
    'Refutation through Reasoning': '\uE001',
    'Refutation through Inadequacy': '\uE002',
    'Refutation through Agreement': '\uE003',
    'Refutation through Ignoring': '\uE004'
};

export function uniqueThemes(blocks: BlockData[]): ClashPointWithTheme[] {
    const points = new Map<string, ClashPointWithTheme>();
    for (const block of blocks) {
        for (const point of block.clashPoints) {
            if (point.theme && point.proWord && point.conWord && !points.has(point.theme.content)) {
                points.set(point.theme.content, { ...point, theme: point.theme, proWord: point.proWord, conWord: point.conWord });
            }
        }
    }
    return [...points.values()];
}

// Distribute themes over up to four concentric rows. Choose the partition
// whose regions are closest to the reference width-to-height ratio of 1.5.
function chooseRows(weights: number[], inner: number, outer: number, angle: number) {
    let best: { inner: number; outer: number; widths: number[] }[] = [];
    let bestScore = Infinity;
    const count = weights.length;
    for (let i = 0; i < count; i++) {
        for (let j = i; j < count - i; j++) {
            for (let k = j; k <= (count - i - j) / 2; k++) {
                const groups = [
                    weights.slice(0, i), weights.slice(i, i + j),
                    weights.slice(i + j, i + j + k), weights.slice(i + j + k)
                ];
                const sums = groups.map(group => group.reduce((sum, n) => sum + n, 0));
                const denominator = sums.reduce((sum, n) => sum + Math.sqrt(n), 0);
                let radius = inner;
                let score = 0;
                const rows = groups.map((group, index) => {
                    const height = (outer - inner) * Math.sqrt(sums[index]) / denominator;
                    const widths = group.map(weight => angle * weight / sums[index]);
                    for (const width of widths) score += Math.abs(width * radius / height - 1.5);
                    const row = { inner: radius, outer: radius + height, widths };
                    radius += height;
                    return row;
                });
                if (score < bestScore) {
                    bestScore = score;
                    best = rows;
                }
            }
        }
    }
    return best;
}

export function themeRegions(data: DebateView, sessionIndex: number) {
    const config = data.parallelSpiralsConfig;
    const blocks = data.sessions[sessionIndex];
    const points = uniqueThemes(blocks);
    const counts = new Map<string, number>();
    const strategies = new Map<string, Set<string>>();
    for (const block of blocks) {
        for (const point of block.clashPoints) {
            if (!point.theme) continue;
            const name = point.theme.content;
            counts.set(name, (counts.get(name) || 0) + 1);
            const used = strategies.get(name) ?? new Set<string>();
            strategies.set(name, used);
            for (const strategy of block.strategies) {
                if (strategy !== 'No Strategy') used.add(strategy);
            }
        }
    }
    const weights = [...counts.values()].sort((a, b) => b - a);
    const start = config.thetaStart[sessionIndex];
    const end = config.thetaEnd[sessionIndex];
    const middle = (start + end) / 2;
    const rows = chooseRows(weights, config.a0, config.a[sessionIndex] - 10, end - start);
    let index = 0;
    return rows.flatMap(row => {
        let theta = start;
        return row.widths.map(width => {
            const point = points[index++];
            const left = theta - .001;
            theta += width;
            const right = theta + .001;
            return {
                id: `theme-${sessionIndex}-${index}`, point, left, right,
                color: data.globalClashPoints.find(c => c.clashPoint === point.clashPoint)?.color ?? 'none',
                inner: row.inner, outer: row.outer, flip: middle >= Math.PI / 2 && middle <= 1.5 * Math.PI,
                strategies: [...(strategies.get(point.theme.content) ?? [])],
                path: band(config, row.outer, row.inner, left, right)
            };
        });
    });
}

export type ThemeRegionData = ReturnType<typeof themeRegions>[number]
