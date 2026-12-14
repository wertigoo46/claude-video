import type { DailyNutritionRow } from '@/types/database';

import { calorieBars, longDate, nutritionSummary, trainingSummary, weightHistory, windowRange } from './derive';

const day = (logged_on: string, calories: number, protein_g = 100, entry_count = 3): DailyNutritionRow => ({
  user_id: 'u',
  logged_on,
  calories,
  protein_g,
  carbs_g: 200,
  fat_g: 60,
  entry_count,
});

describe('windowRange', () => {
  it('covers 30 calendar days ending today, across a month boundary', () => {
    expect(windowRange(new Date(2026, 11, 14))).toEqual({ from: '2026-11-15', to: '2026-12-14' });
    expect(windowRange(new Date(2027, 0, 5), 7)).toEqual({ from: '2026-12-30', to: '2027-01-05' });
  });
});

describe('trainingSummary', () => {
  const sessions = [
    { id: 'a', status: 'completed' as const, started_at: new Date(2026, 11, 1, 18).toISOString(), completed_at: new Date(2026, 11, 1, 19).toISOString() },
    { id: 'b', status: 'completed' as const, started_at: new Date(2026, 11, 1, 7).toISOString(), completed_at: new Date(2026, 11, 1, 7, 30).toISOString() },
    { id: 'c', status: 'completed' as const, started_at: new Date(2026, 11, 3, 18).toISOString(), completed_at: new Date(2026, 11, 3, 18, 45).toISOString() },
    { id: 'd', status: 'in_progress' as const, started_at: new Date(2026, 11, 4, 18).toISOString(), completed_at: null },
  ];
  const sets = [
    { session_id: 'a', weight_kg: 60, reps: 10, is_warmup: false },
    { session_id: 'a', weight_kg: 20, reps: 10, is_warmup: true },
    { session_id: 'c', weight_kg: 100, reps: 5, is_warmup: false },
    { session_id: 'd', weight_kg: 100, reps: 5, is_warmup: false },
  ];

  it('counts finished workouts, time, working sets and volume', () => {
    expect(trainingSummary(sessions, sets)).toEqual({
      workouts: 3,
      minutes: 60 + 30 + 45,
      sets: 2,
      volumeKg: 600 + 500,
      activeDays: 2,
      perWeek: 0.7,
    });
  });

  it('is all zeros with no workouts', () => {
    expect(trainingSummary([], [])).toMatchObject({ workouts: 0, minutes: 0, sets: 0, volumeKg: 0, activeDays: 0, perWeek: 0 });
  });
});

describe('nutritionSummary', () => {
  it('averages only logged days inside the window and counts days near the target', () => {
    const rows = [
      day('2026-12-14', 2000, 150),
      day('2026-12-13', 2500, 110),
      day('2026-12-10', 1500, 100),
      day('2026-11-01', 9000, 500), // outside the window
      day('2026-12-12', 0, 0, 0), // nothing logged
    ];
    expect(nutritionSummary(rows, '2026-11-15', '2026-12-14', 2200)).toEqual({
      daysLogged: 3,
      avgCalories: 2000,
      avgProteinG: 120,
      avgCarbsG: 200,
      avgFatG: 60,
      daysOnTarget: 1, // 2000 is within 10% of 2200; 2500 and 1500 are not
    });
  });

  it('is all zeros with nothing logged', () => {
    expect(nutritionSummary([], '2026-11-15', '2026-12-14', 2200)).toMatchObject({ daysLogged: 0, avgCalories: 0, daysOnTarget: 0 });
  });
});

describe('calorieBars', () => {
  it('gives one bar per day, oldest first, with 0 for empty days', () => {
    const bars = calorieBars([day('2026-12-14', 1800), day('2026-12-12', 2100)], new Date(2026, 11, 14), 3);
    expect(bars).toEqual([
      { label: '12', date: '2026-12-12', value: 2100 },
      { label: '13', date: '2026-12-13', value: 0 },
      { label: '14', date: '2026-12-14', value: 1800 },
    ]);
  });

  it('has unique labels for 14 days across a month boundary', () => {
    const bars = calorieBars([], new Date(2027, 0, 5));
    expect(bars).toHaveLength(14);
    expect(new Set(bars.map((b) => b.label)).size).toBe(14);
    expect(bars[0]!.date).toBe('2026-12-23');
  });
});

describe('weightHistory', () => {
  it('lists newest first with the change since the previous weigh-in', () => {
    const rows = [
      { id: '2', measured_on: '2026-12-10', weight_kg: 71.4 },
      { id: '1', measured_on: '2026-12-01', weight_kg: 72 },
      { id: '3', measured_on: '2026-12-14', weight_kg: 71.4 },
    ];
    expect(weightHistory(rows)).toEqual([
      { id: '3', date: '2026-12-14', kg: 71.4, changeKg: 0 },
      { id: '2', date: '2026-12-10', kg: 71.4, changeKg: -0.6 },
      { id: '1', date: '2026-12-01', kg: 72, changeKg: null },
    ]);
  });
});

describe('longDate', () => {
  it('formats a calendar date with the weekday', () => {
    expect(longDate('2026-12-14')).toBe('Mon 14 Dec 2026');
  });
});
