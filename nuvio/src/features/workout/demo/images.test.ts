import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

import { EXERCISE_IMAGES } from './images';

const root = join(__dirname, '../../../..');

/** Built-in exercise names, read from the migration that seeds them. */
const seeded = (() => {
  const sql = readFileSync(join(root, 'supabase/migrations/20261214000000_workouts.sql'), 'utf8');
  const library = sql.slice(sql.indexOf('insert into public.exercises'), sql.indexOf('-- 4b.'));
  return [...library.matchAll(/^\('([^']+)', '[a-z_]+', '\{/gm)].map((m) => m[1]!.replace(/''/g, "'"));
})();

// ExerciseDemo pulls in React Native components; the lookup itself is plain.
jest.mock('@/components/ui/Card', () => ({ Card: () => null }));
jest.mock('@/components/ui/SegmentedControl', () => ({ SegmentedControl: () => null }));
jest.mock('@/components/ui/Text', () => ({ Text: () => null }));
// eslint-disable-next-line import/first
import { exerciseImages } from './ExerciseDemo';

describe('exercise pictures', () => {
  it('has a start and end picture for every built-in exercise, and nothing else', () => {
    expect(seeded).toHaveLength(43);
    const keys = Object.keys(EXERCISE_IMAGES).sort();
    expect(keys).toEqual(seeded.map((n) => n.toLowerCase()).sort());
    for (const k of keys) {
      expect(EXERCISE_IMAGES[k]!.start).toBeTruthy();
      expect(EXERCISE_IMAGES[k]!.end).toBeTruthy();
    }
  });

  it('points at files that exist', () => {
    const src = readFileSync(join(__dirname, 'images.ts'), 'utf8');
    const paths = [...src.matchAll(/require\('([^']+)'\)/g)].map((m) => m[1]!);
    expect(paths).toHaveLength(86);
    expect(new Set(paths).size).toBe(86);
    for (const p of paths) expect(existsSync(join(__dirname, p))).toBe(true);
  });

  it('finds pictures by name, ignoring case, and none for custom exercises', () => {
    expect(exerciseImages({ name: 'Back Squat', owner_id: null })).toBe(EXERCISE_IMAGES['back squat']);
    expect(exerciseImages({ name: 'back squat', owner_id: null })).not.toBeNull();
    expect(exerciseImages({ name: 'Back Squat', owner_id: 'user-1' })).toBeNull();
    expect(exerciseImages({ name: 'My Own Move', owner_id: null })).toBeNull();
  });
});
