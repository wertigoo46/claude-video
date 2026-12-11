import { readFileSync } from 'fs';
import { join } from 'path';

import { cycleProgress, demoViewBox, framePrims, skeletonAt, solveLimb } from './geometry';
import { DEMOS, demoFor } from './library';

/** Built-in exercise names, read from the migration that seeds them. */
const seeded = (() => {
  const sql = readFileSync(join(__dirname, '../../../../supabase/migrations/20261214000000_workouts.sql'), 'utf8');
  const library = sql.slice(sql.indexOf('insert into public.exercises'), sql.indexOf('-- 4b.'));
  return [...library.matchAll(/^\('([^']+)', '[a-z_]+', '\{/gm)].map((m) => m[1]!.replace(/''/g, "'"));
})();

describe('exercise demos', () => {
  it('has a demo for every built-in exercise, and none for unknown names', () => {
    expect(seeded).toHaveLength(43);
    const missing = seeded.filter((n) => !DEMOS[n.toLowerCase()]);
    expect(missing).toEqual([]);
    const extra = Object.keys(DEMOS).filter((k) => !seeded.some((n) => n.toLowerCase() === k));
    expect(extra).toEqual([]);
  });

  it('shows demos only for built-in exercises', () => {
    expect(demoFor({ name: 'Deadlift', owner_id: null })).not.toBeNull();
    expect(demoFor({ name: 'Deadlift', owner_id: 'user-1' })).toBeNull();
    expect(demoFor({ name: 'Something else', owner_id: null })).toBeNull();
  });

  it.each(Object.entries(DEMOS))('%s: every hand and foot reaches its target in both poses', (_name, demo) => {
    for (const k of [0, 1]) expect(skeletonAt(demo, k).shortfall).toBeLessThan(1.5);
  });

  it.each(Object.entries(DEMOS))('%s: draws finite shapes inside its view box', (_name, demo) => {
    const vb = demoViewBox(demo);
    for (const k of [0, 0.5, 1]) {
      for (const p of framePrims(demo, k)) {
        const pts = p.kind === 'line' ? [p.a, p.b] : [p.c];
        for (const pt of pts) {
          expect(Number.isFinite(pt.x) && Number.isFinite(pt.y)).toBe(true);
          expect(pt.x).toBeGreaterThanOrEqual(vb.x);
          expect(pt.x).toBeLessThanOrEqual(vb.x + vb.w);
          expect(pt.y).toBeGreaterThanOrEqual(vb.y);
          expect(pt.y).toBeLessThanOrEqual(vb.y + vb.h);
        }
      }
    }
  });
});

describe('demo geometry', () => {
  it('solves a two-bone limb that reaches its target', () => {
    const { joint, end } = solveLimb({ x: 0, y: 0 }, { x: 0, y: 50 }, 30, 30, { x: 1, y: 0 });
    expect(end.y).toBeCloseTo(50);
    expect(joint.x).toBeGreaterThan(0); // bends towards the hint
    expect(Math.hypot(joint.x, joint.y)).toBeCloseTo(30);
  });

  it('points a limb straight at a target out of reach', () => {
    const { end } = solveLimb({ x: 0, y: 0 }, { x: 0, y: 100 }, 30, 30, { x: 1, y: 0 });
    expect(end.y).toBeCloseTo(60, 1);
    expect(Math.abs(end.x)).toBeLessThan(0.5);
  });

  it('loops start -> end -> start with pauses', () => {
    expect(cycleProgress(0)).toBe(0);
    expect(cycleProgress(0.5)).toBe(1);
    expect(cycleProgress(0.99)).toBe(0);
    expect(cycleProgress(1.5)).toBe(1);
    expect(cycleProgress(0.3)).toBeGreaterThan(0);
    expect(cycleProgress(0.3)).toBeLessThan(1);
  });
});
