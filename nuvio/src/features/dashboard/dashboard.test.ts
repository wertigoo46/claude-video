import type { WeightLogRow, WorkoutSessionRow } from '@/types/database';

import {
  caloriesLeft,
  changeIsProgress,
  dayTotals,
  emptyDay,
  formatWeightChange,
  sessionMinutes,
  shortDate,
  startOfWeek,
  todayTraining,
  weekActivity,
  weightTrend,
} from './derive';

const w = (measured_on: string, weight_kg: number): WeightLogRow => ({
  id: measured_on,
  user_id: 'u',
  measured_on,
  weight_kg,
  body_fat_pct: null,
  note: null,
  created_at: '',
});

// Local times, so the tests behave the same in every time zone.
const local = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min);
const session = (name: string, start: Date, minutes: number | null, status: WorkoutSessionRow['status'] = 'completed'): WorkoutSessionRow => ({
  id: name,
  user_id: 'u',
  plan_id: null,
  name,
  status,
  started_at: start.toISOString(),
  completed_at: minutes === null ? null : new Date(start.getTime() + minutes * 60000).toISOString(),
  notes: null,
  exercise_ids: [],
  created_at: '',
});

describe('week boundaries', () => {
  it('starts weeks on Monday at local midnight', () => {
    expect(startOfWeek(local(2026, 12, 11, 21, 30))).toEqual(local(2026, 12, 7)); // Friday
    expect(startOfWeek(local(2026, 12, 7, 0, 0))).toEqual(local(2026, 12, 7)); // Monday
    expect(startOfWeek(local(2026, 12, 13, 23, 59))).toEqual(local(2026, 12, 7)); // Sunday
    expect(startOfWeek(local(2027, 1, 1))).toEqual(local(2026, 12, 28)); // across a year
  });
});

describe('nutrition', () => {
  it('reads view rows and handles days without entries', () => {
    expect(dayTotals(null)).toEqual(emptyDay);
    expect(
      dayTotals({ user_id: 'u', logged_on: '2026-12-11', calories: 1240, protein_g: 88.5, carbs_g: 120, fat_g: 40.2, entry_count: 3 }),
    ).toEqual({ calories: 1240, proteinG: 88.5, carbsG: 120, fatG: 40.2, entries: 3 });
  });

  it('computes calories left and over', () => {
    expect(caloriesLeft(1240, 2000)).toEqual({ left: 760, over: false });
    expect(caloriesLeft(2150.4, 2000)).toEqual({ left: -150, over: true });
    expect(caloriesLeft(0, 2000)).toEqual({ left: 2000, over: false });
  });
});

describe('weight trend', () => {
  const today = local(2026, 12, 11);

  it('returns null without weigh-ins and no change with one', () => {
    expect(weightTrend([], today)).toBeNull();
    expect(weightTrend([w('2026-12-11', 70)], today)).toMatchObject({ change: null, changeDays: null, loggedToday: true });
  });

  it('compares with the newest weigh-in at least 30 days older', () => {
    const t = weightTrend([w('2026-12-11', 68.4), w('2026-11-01', 71), w('2026-11-10', 70.2), w('2026-12-01', 69)], today)!;
    expect(t.latest).toEqual({ date: '2026-12-11', kg: 68.4 });
    expect(t.change).toBe(-1.8); // vs 10 Nov
    expect(t.changeDays).toBe(31);
    expect(t.points.map((p) => p.date)).toEqual(['2026-11-01', '2026-11-10', '2026-12-01', '2026-12-11']);
  });

  it('falls back to the oldest weigh-in when history is shorter', () => {
    const t = weightTrend([w('2026-12-09', 70.5), w('2026-12-02', 71.5)], today)!;
    expect(t.change).toBe(1 - 2); // −1.0
    expect(t.changeDays).toBe(7);
    expect(t.loggedToday).toBe(false);
  });

  it('formats changes in the user units', () => {
    expect(formatWeightChange(-1.8, 'metric')).toBe('−1.8 kg');
    expect(formatWeightChange(0.5, 'metric')).toBe('+0.5 kg');
    expect(formatWeightChange(-1, 'imperial')).toBe('−2.2 lb');
    expect(formatWeightChange(0.01, 'metric')).toBe('No change');
    expect(shortDate('2026-12-01')).toBe('1 Dec');
  });

  it('knows which direction is progress for the goal', () => {
    expect(changeIsProgress(-1, 'lose_fat')).toBe(true);
    expect(changeIsProgress(1, 'lose_fat')).toBe(false);
    expect(changeIsProgress(1, 'build_muscle')).toBe(true);
    expect(changeIsProgress(1, 'maintain')).toBeNull();
    expect(changeIsProgress(0, 'lose_fat')).toBeNull();
  });
});

describe('training', () => {
  const weekStart = local(2026, 12, 7);

  it('measures completed sessions only, with a sane cap', () => {
    expect(sessionMinutes(session('a', local(2026, 12, 8, 18), 52))).toBe(52);
    expect(sessionMinutes(session('b', local(2026, 12, 8, 18), null, 'in_progress'))).toBe(0);
    expect(sessionMinutes(session('c', local(2026, 12, 8, 18), 60 * 20))).toBe(300);
  });

  it('groups the week by local day', () => {
    const days = weekActivity(
      [
        session('Push', local(2026, 12, 7, 7, 0), 45),
        session('Pull', local(2026, 12, 9, 23, 30), 40), // late Wednesday stays on Wednesday
        session('Legs', local(2026, 12, 11, 18), 60),
        session('Abs', local(2026, 12, 11, 19, 10), 15),
        session('Open', local(2026, 12, 11, 20), null, 'in_progress'),
        session('Old', local(2026, 12, 6, 10), 50), // last Sunday: not this week
      ],
      weekStart,
    );
    expect(days.map((d) => d.label)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(days.map((d) => d.minutes)).toEqual([45, 0, 40, 0, 75, 0, 0]);
    expect(days.map((d) => d.workouts)).toEqual([1, 0, 1, 0, 2, 0, 0]);
    expect(days[4]!.date).toBe('2026-12-11');
  });

  it('describes today', () => {
    const today = local(2026, 12, 11, 21);
    expect(todayTraining([], today)).toEqual({ kind: 'none' });
    expect(todayTraining([session('Push', local(2026, 12, 9, 18), 45)], today)).toEqual({ kind: 'none' });
    expect(
      todayTraining([session('Legs', local(2026, 12, 11, 18), 60), session('Abs', local(2026, 12, 11, 19, 10), 15)], today),
    ).toEqual({ kind: 'done', name: 'Abs', minutes: 75, count: 2 });
    const open = session('Push', local(2026, 12, 10, 20), null, 'in_progress');
    expect(todayTraining([open], today)).toEqual({ kind: 'in_progress', name: 'Push', startedAt: open.started_at });
  });
});
