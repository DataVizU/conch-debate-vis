import type { BlockData, DebateView, ParallelSpiralsConfig } from '../lib/data'

type Config = ParallelSpiralsConfig
export type Point = [number, number]
export interface BlockArc {
    block: BlockData
    start: number
    end: number
    outer: number
    path: string
    raised: string
    area: string
}
interface TurnArc {
    order: number
    start: number
    end: number
    blocks: BlockArc[]
    area: string
}
export interface SessionArc {
    index: number
    turns: TurnArc[]
    area: string
}
export interface ChordNode {
    clashPoint?: string
    color: string
    path: string
}

// The reference spiral starts at twelve o'clock and runs clockwise.
export function point(config: Config, intercept: number, theta: number): Point {
    const radius = intercept + config.b * theta;
    return [config.x0 + radius * Math.sin(theta), config.y0 - radius * Math.cos(theta)];
}

const angularStep = 0.001;
const drawingTolerance = 0.025;
function lastSampleIndex(start: number, end: number) {
    return Math.max(0, Math.ceil((end - start) / angularStep) - 1);
}

// Keep the end-exclusive angular grid at boundaries shared by marks and labels.
export function lastSampleAngle(start: number, end: number) {
    return start + lastSampleIndex(start, end) * angularStep;
}

function samples(config: Config, intercept: number, start: number, end: number, tolerance = drawingTolerance) {
    const last = lastSampleIndex(start, end);
    const radius = Math.max(Math.abs(intercept + config.b * start), Math.abs(intercept + config.b * end));
    // A chord over angle h deviates by at most max(|p''|) * h² / 8.
    const acceleration = Math.max(1, Math.hypot(radius, 2 * config.b));
    const stride = Math.max(1, Math.floor(Math.sqrt(8 * tolerance / acceleration) / angularStep));
    const points: string[] = [];
    for (let i = 0; i < last; i += stride) {
        points.push(point(config, intercept, start + i * angularStep).join(','));
    }
    points.push(point(config, intercept, start + last * angularStep).join(','));
    return points;
}

export function line(config: Config, intercept: number, start: number, end: number, reverse = false) {
    const points = samples(config, intercept, start, end);
    if (reverse) points.reverse();
    return 'M' + points.join('L');
}

export function band(config: Config, outer: number, inner: number, start: number, end: number, tolerance = drawingTolerance) {
    const points = samples(config, outer, start, end, tolerance);
    points.push(...samples(config, inner, start, end, tolerance).reverse());
    return 'M' + points.join('L') + 'Z';
}

// Integral of sqrt(b² + (a + bθ)²). Use it for both the reference
// session and block boundaries so every spoken word has the same arc length.
function arcLengthAt(config: Config, a: number, theta: number) {
    const r = a + config.b * theta;
    return (r * Math.hypot(config.b, r) + config.b ** 2 * Math.asinh(r / config.b)) / (2 * config.b);
}

function angleAtLength(config: Config, a: number, start: number, end: number, length: number) {
    const target = arcLengthAt(config, a, start) + length;
    let low = start;
    let high = end;
    let mid = (low + high) / 2;
    while (high - low > 1e-6) {
        mid = (low + high) / 2;
        if (arcLengthAt(config, a, mid) < target) low = mid;
        else high = mid;
    }
    return mid;
}

export const sides = ['#dbdbdb', '#44474d'];
export const shadow = 'drop-shadow(0 25px 25px rgb(0 0 0 / .15))';

export function sessionArcs(data: DebateView): SessionArc[] {
    const config = data.parallelSpiralsConfig;
    const { a, a0, thetaStart, thetaEnd } = config;
    const firstLength = arcLengthAt(config, a[0], thetaEnd[0]) - arcLengthAt(config, a[0], thetaStart[0]);
    const wordLength = firstLength / data.sessions[0].reduce((sum, block) => sum + block.count, 0);
    return data.sessions.map((session, index) => {
        let start = thetaStart[index];
        const outer = a[index];
        const turns: TurnArc[] = [];
        for (const [i, block] of session.entries()) {
            const end = i === session.length - 1 ? thetaEnd[index]
                : angleAtLength(config, outer, start, thetaEnd[index], wordLength * block.count);
            if (turns.at(-1)?.order !== block.turnOrder) {
                turns.push({ order: block.turnOrder, start, end, area: '', blocks: [] });
            }
            const turn = turns[turns.length - 1];
            turn.end = end;
            turn.blocks.push({
                block, start, end, outer,
                path: line(config, outer, start, end),
                raised: line(config, outer + 2, start, end),
                area: band(config, outer - 10, a0, start, end)
            });
            start = end;
        }
        for (const turn of turns) turn.area = band(config, outer - 10, a0, turn.start, turn.end);
        return { index, turns, area: band(config, outer - 10, a0, thetaStart[index], thetaEnd[index]) };
    });
}

export function chordNodes(data: DebateView): ChordNode[][] {
    const config = data.parallelSpiralsConfig;
    return data.sessions.map((session, index) => {
        const counts = new Map<string, number>();
        for (const block of session) {
            for (const {clashPoint} of block.clashPoints) counts.set(clashPoint, (counts.get(clashPoint) || 0) + 1);
        }
        const clashes = data.globalClashPoints.filter(c => counts.has(c.clashPoint));
        const total = clashes.reduce((sum, c) => sum + (counts.get(c.clashPoint) ?? 0), 0);
        let outer = config.a0;
        // Adjacent chord bands share a clickable boundary. Preserve every hit-test point.
        const region = (a: number, a0: number) => band(config, a, a0, config.thetaStart[index], config.thetaEnd[index], 0);
        if (!clashes.length) return [{ color: '#a19f9f', path: region(outer, outer - 40) }];
        return clashes.map(clash => {
            const inner = outer - (counts.get(clash.clashPoint) ?? 0) * 40 / total;
            const path = region(outer, inner);
            outer = inner;
            return { ...clash, path };
        });
    });
}

export function chordLinks(data: DebateView, arcs: SessionArc[]) {
    const config = data.parallelSpiralsConfig;
    const byContent = new Map<string, BlockArc>();
    for (const session of arcs) {
        for (const turn of session.turns) {
            for (const arc of turn.blocks) {
                for (const content of arc.block.contentIdList) byContent.set(content, arc);
            }
        }
    }
    const names = new Set(data.globalClashPoints.map(c => c.clashPoint));
    const center: Point = [config.x0, config.y0];
    const average = (p: Point, q: Point): Point => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const curve = (p: Point, q: Point, r: Point) => `M${p}Q${q} ${r}`;
    function anchor(arc: BlockArc) {
        const theta = (arc.start + arc.end) / 2;
        return {
            inner: point(config, config.a0 - 40, theta),
            outer: point(config, arc.outer - 10, theta),
            color: sides[arc.block.groupType]
        };
    }
    return Object.values(data.contentEdge).flatMap(edge => {
        if (!edge.flashpoints.some(c => names.has(c.clashPoint))) return [];
        const from = byContent.get(edge.sourceContentId);
        const to = byContent.get(edge.targetContentId);
        if (!from || !to || from === to) return [];
        const source = anchor(from);
        const target = anchor(to);
        const control1 = average(source.inner, center);
        const control2 = average(target.inner, center);
        const middle = average(control1, control2);
        const slope = Math.abs((middle[1] - source.inner[1]) / (middle[0] - source.inner[0])) || 0;
        const gradient = ([x, y]: Point) => ({
            x1: +(x < middle[0]), x2: +(x >= middle[0]),
            y1: y < middle[1] ? slope : 0, y2: y >= middle[1] ? slope : 0
        });
        return [{
            edge, source, target,
            path: curve(source.inner, center, target.inner),
            first: curve(source.inner, control1, middle), second: curve(middle, control2, target.inner),
            grad1: gradient(source.inner), grad2: gradient(target.inner)
        }];
    });
}
