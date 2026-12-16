import { barHeights, labelGroups, linePoints, progressFraction, ringGeometry, toPath } from './geometry';

describe('progressFraction', () => {
  it('returns the share of the target reached', () => {
    expect(progressFraction(620, 850)).toBeCloseTo(0.7294, 4);
  });
  it('clamps above the target and below zero', () => {
    expect(progressFraction(1200, 850)).toBe(1);
    expect(progressFraction(-5, 850)).toBe(0);
  });
  it('treats a zero, negative or invalid target as no progress', () => {
    expect(progressFraction(100, 0)).toBe(0);
    expect(progressFraction(100, -10)).toBe(0);
    expect(progressFraction(Number.NaN, 100)).toBe(0);
  });
});

describe('ringGeometry', () => {
  it('computes radius from size minus stroke', () => {
    const g = ringGeometry(160, 12, 0.5);
    expect(g.radius).toBe(74);
    expect(g.center).toBe(80);
    expect(g.circumference).toBeCloseTo(2 * Math.PI * 74);
  });
  it('offsets the dash by the remaining fraction', () => {
    const empty = ringGeometry(100, 10, 0);
    const full = ringGeometry(100, 10, 1);
    const half = ringGeometry(100, 10, 0.5);
    expect(empty.dashOffset).toBeCloseTo(empty.circumference);
    expect(full.dashOffset).toBeCloseTo(0);
    expect(half.dashOffset).toBeCloseTo(half.circumference / 2);
  });
});

describe('linePoints', () => {
  it('returns nothing for no data', () => {
    expect(linePoints([], 100, 50)).toEqual([]);
  });
  it('spreads points across the padded width', () => {
    const pts = linePoints([1, 2, 3], 120, 60, 10);
    expect(pts.map((p) => p.x)).toEqual([10, 60, 110]);
  });
  it('draws higher values higher up (smaller y)', () => {
    const [a, b] = linePoints([70, 72.5], 100, 100, 0);
    expect(b!.y).toBeLessThan(a!.y);
  });
  it('keeps every point inside the box', () => {
    for (const p of linePoints([70, 70.6, 70.9, 71.4, 72.5], 300, 140, 10)) {
      expect(p.y).toBeGreaterThanOrEqual(10);
      expect(p.y).toBeLessThanOrEqual(130);
    }
  });
  it('draws a flat series through the middle', () => {
    const pts = linePoints([5, 5, 5], 100, 100, 0);
    pts.forEach((p) => expect(p.y).toBeCloseTo(50));
  });
  it('centres a single point', () => {
    expect(linePoints([42], 100, 100, 10)[0]).toEqual({ x: 50, y: 50 });
  });
});

describe('toPath', () => {
  it('builds an SVG path', () => {
    expect(toPath([{ x: 0, y: 1 }, { x: 2.5, y: 3 }])).toBe('M0.00 1.00 L2.50 3.00');
  });
});

describe('barHeights', () => {
  it('scales to the largest value', () => {
    expect(barHeights([50, 100, 25], 80)).toEqual([40, 80, 20]);
  });
  it('scales to an explicit max (e.g. the target)', () => {
    expect(barHeights([1200, 2400], 100, 2400)).toEqual([50, 100]);
  });
  it('returns zeros when everything is zero', () => {
    expect(barHeights([0, 0], 100)).toEqual([0, 0]);
  });
});

describe('labelGroups', () => {
  it('counts groups back from the newest bar', () => {
    expect(labelGroups(13, 4)).toEqual([
      { last: 0, size: 1 },
      { last: 4, size: 4 },
      { last: 8, size: 4 },
      { last: 12, size: 4 },
    ]);
    expect(labelGroups(12, 2).map((g) => g.last)).toEqual([1, 3, 5, 7, 9, 11]);
    expect(labelGroups(3, 4)).toEqual([{ last: 2, size: 3 }]);
  });
});
