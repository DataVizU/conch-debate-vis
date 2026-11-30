import type { BlockData, DebateView } from '../lib/data'
import type { Point } from './spirals.ts'

interface Usage {
  block: BlockData
  names: string[]
  points: Point[]
}

interface Column {
  name: string
  max: number
  x: number
  width: number
  iconTransform: string
}

// Lay out strategy columns against the same session radii as the parallel spirals.
const chartWidth = 1268;
const margin = 32;
const patternSpace = 72;
export const patternIcon = 10;
export const patternPad = 2;
const patternStep = patternIcon + patternPad;
export const patternHeight = patternIcon + 2 * patternPad;
const rowStep = patternHeight + patternPad;
const cellPad = 1;
const segmentRadius = 5;

function bezier(from: number[], to: number[]) {
  const mid = (from[0] + to[0]) / 2;
  return `C${mid},${from[1]} ${mid},${to[1]} ${to}`;
}

function backdrop(x0: number, xEnd: number, y: number, diameter: number, groups: Usage[][]) {
  const gap = (diameter - rowStep * groups.length - patternPad) / 2;
  const top = y + gap + patternPad;
  const bottom = y + diameter - 2 * cellPad - gap;
  const left = (group: Usage[]) => 5 + xEnd - group[0].names.length * patternStep + patternPad;
  const a = [x0, y];
  const b = [left(groups[0]), top];
  const c = [xEnd, top];
  const d = [xEnd + 17, y + cellPad];
  const e = [d[0], y + diameter - 3 * cellPad];
  const f = [xEnd, bottom];
  const g = [left(groups[groups.length - 1]), bottom];
  const h = [x0, y + diameter];
  return `M${a}${bezier(a, b)}L${c}${bezier(c, d)}L${e}${bezier(e, f)}L${g}${bezier(g, h)}Z`;
}

// Shared corners disappear between adjacent units belonging to the same side.
function unitPath(x: number, y: number, width: number, height: number, roundLeft: boolean, roundRight: boolean) {
  const left = roundLeft ? segmentRadius : 0;
  const right = roundRight ? segmentRadius : 0;
  const x1 = x + width;
  const y1 = y + height;
  return [
    `M${x + left},${y} H${x1 - right}`,
    `C${x1 - right},${y} ${x1},${y} ${x1},${y + right} V${y1 - right}`,
    `C${x1},${y1 - right} ${x1},${y1} ${x1 - right},${y1} H${x + left}`,
    `C${x + left},${y1} ${x},${y1} ${x},${y1 - left} V${y + left}`,
    `C${x},${y + left} ${x},${y} ${x + left},${y} Z`,
  ].join(' ');
}

function groupPatterns(usages: Usage[]) {
  const groups = new Map<string, Usage[]>();
  for (const usage of usages) {
    const key = usage.names.join('|');
    const group = groups.get(key) ?? [];
    group.push(usage);
    groups.set(key, group);
  }
  return [...groups.values()];
}

function sessionLayout(blocks: BlockData[], y: number, radius: number, columns: Column[], names: string[], x0: number, xEnd: number, cellWidth: number) {
  const diameter = 2 * radius;
  const height = diameter - 2 * cellPad;
  const counts = [0, 0];
  const usages: Usage[] = [];
  for (const block of blocks) {
    counts[block.groupType]++;
    const strategies = columns.filter(col => block.strategies.includes(col.name)).map(col => col.name);
    if (strategies.length) usages.push({ block, names: strategies, points: [] });
  }
  // The backdrop uses catalogue order, while the pattern labels follow column order.
  const combined = usages.filter(u => u.names.length > 1);
  combined.sort((a,b) =>
    names.findIndex(n => a.names.includes(n)) - names.findIndex(n => b.names.includes(n)));
  const unsortedGroups = groupPatterns(combined);
  const area = combined.length ? backdrop(x0, xEnd, y, diameter, unsortedGroups) : '';
  combined.sort((a,b) =>
    columns.findIndex(c => c.name === a.names[0]) - columns.findIndex(c => c.name === b.names[0]));
  const groups = groupPatterns(combined);
  const patterns = groups.flat();
  const units = columns.map(col => {
    const matches = usages.filter(u => u.names.includes(col.name))
      .sort((a,b) => a.block.groupType - b.block.groupType);
    return matches.map((usage, i) => {
      const side = usage.block.groupType;
      const x = col.x + i * cellWidth;
      if (usage.names.length > 1) {
        usage.points.push([
          x + cellWidth / 2,
          y - cellPad / 2 + (patterns.indexOf(usage) + 0.5) / patterns.length * (diameter - cellPad)
        ]);
      }
      const path = unitPath(x, y, cellWidth, height,
        matches[i - 1]?.block.groupType !== side, matches[i + 1]?.block.groupType !== side);
      return { block: usage.block, path };
    });
  });
  const totalHeight = rowStep * groups.length - patternPad;
  const labels = groups.flatMap((group, gi) => group.map((usage, i) => {
    const width = usage.names.length * patternStep + patternPad;
    const x = xEnd - width + patternPad * (group.length - i) * 2;
    const top = y + (diameter - totalHeight) / 2 + rowStep * gi + patternPad * i;
    const start = usage.points[0];
    const mid = (xEnd + start[0]) / 2;
    const leader = `M${x + width},${top + patternHeight / 2}C${mid},${top + patternHeight / 2} ${mid},${start[1]} ${start}`;
    return { ...usage, x, y: top, width, leader, index: i, groupIndex: gi };
  }));
  const fraction = counts[0] / blocks.length;
  const angle = fraction * Math.PI * 2;
  const divider = [radius * Math.sin(angle), -radius * Math.cos(angle)];
  const slice = `M0,${-radius}A${radius},${radius} 0 ${fraction > 0.5 ? 1 : 0} 1 ${divider}L0,0Z`;
  const rest = `M${divider}A${radius},${radius} 0 ${fraction < 0.5 ? 1 : 0} 1 0,${-radius}L0,0Z`;
  return { y, radius, cy: y + radius, height, area, units, labels, fraction, slice, rest };
}

export function strategyLayout(data: DebateView) {
  const names = Object.keys(data.strategyMap).filter(n => n !== 'No Strategy');
  const { x0, y0, a, r } = data.parallelSpiralsConfig;
  const start = x0 + patternSpace + margin;
  const maxima = names.map(name => ({
    name,
    max: Math.max(...data.sessions.map(session => session.filter(b => b.strategies.includes(name)).length)),
  })).sort((a,b) => a.max - b.max);
  const total = maxima.reduce((acc, c) => acc + c.max, 0);
  const cellWidth = (chartWidth - start - margin / 2 - (maxima.length - 1) * cellPad) / (total || 1);
  const icon = Math.min(24, 2 * cellWidth);
  const headHeight = icon + 2 * cellPad;
  const headY = y0 - a[a.length - 1] - r[r.length - 1] - headHeight - cellPad;
  let x = start;
  const columns: Column[] = maxima.map(column => {
    const width = column.max * cellWidth;
    const left = x;
    x += width + cellPad;
    const iconTransform = `translate(${left + (width - icon) / 2}, ${headY + cellPad}) scale(${icon / 62})`;
    return { ...column, x: left, width, iconTransform };
  });
  const rows = data.sessions.map((blocks, i) =>
    sessionLayout(blocks, y0 - a[i] - r[i] + cellPad, r[i], columns, names, x0, start - 12, cellWidth));
  return { columns, rows, x0, headY, headHeight };
}
