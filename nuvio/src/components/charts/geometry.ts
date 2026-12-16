/** Pure chart maths, kept separate from rendering so it can be unit-tested. */

/** Fraction of a target reached, clamped to [0, 1]. A zero or missing target counts as 0. */
export function progressFraction(value: number, target: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(target) || target <= 0) return 0;
  return Math.min(1, Math.max(0, value / target));
}

export type RingGeometry = {
  radius: number;
  circumference: number;
  /** strokeDashoffset that shows `fraction` of the ring. */
  dashOffset: number;
  center: number;
};

export function ringGeometry(size: number, strokeWidth: number, fraction: number): RingGeometry {
  const radius = Math.max(0, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const f = Math.min(1, Math.max(0, fraction));
  return { radius, circumference, dashOffset: circumference * (1 - f), center: size / 2 };
}

export type Point = { x: number; y: number };

/**
 * Maps a series of values to points inside a box. The y range gets 10% headroom (min 1 unit),
 * so a flat series draws as a line through the middle instead of along an edge.
 */
export function linePoints(values: readonly number[], width: number, height: number, padding = 8): Point[] {
  if (values.length === 0) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = Math.max((max - min) * 0.1, 1);
  const lo = min - pad;
  const hi = max + pad;
  const innerW = Math.max(0, width - padding * 2);
  const innerH = Math.max(0, height - padding * 2);
  const stepX = values.length > 1 ? innerW / (values.length - 1) : 0;
  return values.map((v, i) => ({
    x: padding + (values.length > 1 ? i * stepX : innerW / 2),
    y: padding + innerH - ((v - lo) / (hi - lo)) * innerH,
  }));
}

export function toPath(points: readonly Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
}

/** Bar heights relative to the largest value (or to `max` if given). */
export function barHeights(values: readonly number[], height: number, max?: number): number[] {
  const top = max ?? Math.max(0, ...values);
  if (top <= 0) return values.map(() => 0);
  return values.map((v) => Math.max(0, Math.min(1, v / top)) * height);
}

/** Bar groups for sparse labels, oldest first: the index of each group's last bar and its size. */
export function labelGroups(count: number, every: number): { last: number; size: number }[] {
  const groups: { last: number; size: number }[] = [];
  for (let last = count - 1; last >= 0; last -= every) groups.unshift({ last, size: Math.min(every, last + 1) });
  return groups;
}
