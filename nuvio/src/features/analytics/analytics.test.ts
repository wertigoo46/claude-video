import {
  change,
  chartBucket,
  consistency,
  formatChange,
  isEmpty,
  mondayOf,
  muscleSplit,
  periodLabel,
  periodTitle,
  periodSummary,
  personalRecords,
  rangeWindows,
  recentPeriods,
  reportWindow,
  strengthTrends,
  summarize,
  weeksBetween,
  weightTrend,
  type LiftRow,
  type SeriesRow,
} from './derive';

const today = new Date(2026, 11, 16); // Wed 16 Dec 2026
const row = (period_start: string, o: Partial<SeriesRow> = {}): SeriesRow => ({
  period_start,
  workouts: 0,
  active_days: 0,
  sets: 0,
  volume_kg: 0,
  minutes: 0,
  nutrition_days: 0,
  avg_calories: null,
  avg_protein_g: null,
  days_near_target: 0,
  days_protein_hit: 0,
  weigh_ins: 0,
  avg_weight_kg: null,
  last_weight_kg: null,
  ...o,
});
const lift = (name: string, o: Partial<LiftRow> = {}): LiftRow => ({
  exercise_id: name,
  name,
  primary_muscle: 'chest',
  equipment: 'barbell',
  workouts: 2,
  sets: 6,
  volume_kg: 1000,
  first_e1rm: 100,
  last_e1rm: 110,
  best_e1rm: 110,
  best_weight_kg: 90,
  best_reps: 7,
  best_on: '2026-12-10',
  previous_best_e1rm: null,
  ...o,
});

describe('ranges and periods', () => {
  it('weeks start on Monday', () => {
    expect(mondayOf(today).getDate()).toBe(14);
    expect(mondayOf(new Date(2026, 11, 20)).getDate()).toBe(14); // Sunday
  });

  it('3 months is the last 13 weeks, with the 13 before for comparison', () => {
    const w = rangeWindows('3m', today);
    expect(w.current).toEqual({ from: '2026-09-21', to: '2026-12-16' });
    expect(w.previous).toEqual({ from: '2026-06-22', to: '2026-09-20' });
  });

  it('1 year is the last 12 months; all time has no start and no comparison', () => {
    expect(rangeWindows('1y', today)).toEqual({
      current: { from: '2026-01-01', to: '2026-12-16' },
      previous: { from: '2025-01-01', to: '2025-12-31' },
    });
    expect(rangeWindows('all', today)).toEqual({ current: { from: null, to: '2026-12-16' }, previous: null });
  });

  it('keeps charts to at most 13 bars', () => {
    expect(chartBucket('3m', null, today)).toBe('week');
    expect(chartBucket('1y', null, today)).toBe('month');
    expect(chartBucket('all', '2026-03-05', today)).toBe('month');
    expect(chartBucket('all', '2025-01-05', today)).toBe('quarter');
    expect(chartBucket('all', '2022-06-01', today)).toBe('year');
  });

  it('labels periods', () => {
    expect(periodLabel('week', '2026-12-14')).toBe('14 Dec');
    expect(periodLabel('month', '2026-12-01')).toBe('Dec');
    expect(periodLabel('quarter', '2026-10-01')).toBe('Q4 ’26');
    expect(periodLabel('year', '2025-01-01')).toBe('2025');
    expect(periodTitle('week', '2026-12-14')).toBe('Week of 14 Dec 2026');
    expect(periodTitle('month', '2026-11-01')).toBe('November 2026');
  });

  it('report windows end today at the latest, with the period before', () => {
    expect(reportWindow('week', '2026-12-14', today)).toEqual({ from: '2026-12-14', to: '2026-12-16', previousFrom: '2026-12-07' });
    expect(reportWindow('week', '2026-12-09', today)).toEqual({ from: '2026-12-07', to: '2026-12-13', previousFrom: '2026-11-30' });
    expect(reportWindow('month', '2026-02-01', today)).toEqual({ from: '2026-02-01', to: '2026-02-28', previousFrom: '2026-01-01' });
    expect(recentPeriods('week', today, 3)).toEqual(['2026-12-14', '2026-12-07', '2026-11-30']);
    expect(recentPeriods('month', today, 3)).toEqual(['2026-12-01', '2026-11-01', '2026-10-01']);
  });
});

describe('summaries', () => {
  const weeks = [
    row('2026-11-23', { workouts: 3, active_days: 3, sets: 40, volume_kg: 9000, minutes: 150, nutrition_days: 7, avg_calories: 2400, avg_protein_g: 140, days_near_target: 5, days_protein_hit: 6 }),
    row('2026-11-30', { workouts: 2, active_days: 2, sets: 30, volume_kg: 6000, minutes: 100, nutrition_days: 3, avg_calories: 2000, avg_protein_g: 100, days_near_target: 1, days_protein_hit: 1 }),
    row('2026-12-07'),
    row('2026-12-14', { workouts: 1, active_days: 1, sets: 12, volume_kg: 2500.4, minutes: 50 }),
  ];

  it('adds up training and averages nutrition over logged days only', () => {
    const s = summarize(weeks, 4);
    expect(s).toMatchObject({ workouts: 6, sets: 82, volumeKg: 17500, minutes: 300, activeDays: 6, perWeek: 1.5 });
    expect(s.nutritionDays).toBe(10);
    expect(s.avgCalories).toBe(2280); // (7 x 2400 + 3 x 2000) / 10
    expect(s.avgProteinG).toBe(128);
    expect(s.nearTargetPct).toBe(60);
    expect(s.proteinHitPct).toBe(70);
  });

  it('summarises a period in one line', () => {
    expect(periodSummary(undefined)).toBe('Nothing logged');
    expect(periodSummary(row('2026-12-07'))).toBe('Nothing logged');
    expect(periodSummary(weeks[0])).toBe('3 workouts · 7 days of food');
    expect(periodSummary(row('2026-12-07', { workouts: 1, weigh_ins: 1, nutrition_days: 1 }))).toBe('1 workout · 1 day of food · 1 weigh-in');
  });

  it('says nothing about nutrition when nothing was logged', () => {
    const s = summarize([row('2026-12-07')], 1);
    expect(s.avgCalories).toBeNull();
    expect(s.nearTargetPct).toBeNull();
    expect(isEmpty([row('2026-12-07')])).toBe(true);
    expect(isEmpty(weeks)).toBe(false);
  });

  it('counts active weeks and the current streak', () => {
    expect(consistency(weeks)).toEqual({ weeks: 4, activeWeeks: 3, pct: 75, streak: 1 });
    // This week has no workout yet: the streak still counts from last week.
    expect(consistency(weeks.slice(0, 3)).streak).toBe(2);
    expect(consistency([...weeks.slice(0, 3), row('2026-12-14')]).streak).toBe(0);
    expect(consistency(weeks.slice(0, 2)).streak).toBe(2);
    expect(consistency([...weeks.slice(0, 2), row('2026-12-07', { workouts: 1 }), row('2026-12-14')]).streak).toBe(3);
  });

  it('measures weeks between dates', () => {
    expect(weeksBetween('2026-12-14', '2026-12-20')).toBe(1);
    expect(weeksBetween('2026-12-16', '2026-12-16')).toBeCloseTo(1 / 7);
  });
});

describe('weight trend', () => {
  it('needs two periods with weigh-ins', () => {
    expect(weightTrend([row('2026-11-01', { weigh_ins: 2, avg_weight_kg: 72 })], 'month')).toBeNull();
  });

  it('gives the change and the rate per week', () => {
    const t = weightTrend(
      [
        row('2026-09-21', { weigh_ins: 1, avg_weight_kg: 74 }),
        row('2026-09-28'),
        row('2026-12-14', { weigh_ins: 2, avg_weight_kg: 71.6 }),
      ],
      'week',
    )!;
    expect(t.values).toEqual([74, 71.6]);
    expect(t.labels).toEqual(['21 Sep', '14 Dec']);
    expect(t.change).toBe(-2.4);
    expect(t.perWeek).toBeCloseTo(-0.2, 2); // 12 weeks apart
  });
});

describe('comparisons and lifts', () => {
  it('compares with the previous period', () => {
    expect(change(3, 2)).toBe(50);
    expect(change(1.5, 2)).toBe(-25);
    expect(change(2, 0)).toBeNull();
    expect(change(null, 2)).toBeNull();
    expect(formatChange(50)).toBe('+50%');
    expect(formatChange(-25)).toBe('−25%');
    expect(formatChange(0)).toBe('same');
  });

  it('strength trends: only exercises done twice or more', () => {
    const t = strengthTrends([lift('Bench'), lift('Squat', { workouts: 1 }), lift('Row', { first_e1rm: 80, last_e1rm: 76 })]);
    expect(t.map((l) => [l.name, l.changePct])).toEqual([
      ['Bench', 10],
      ['Row', -5],
    ]);
  });

  it('muscle split by working sets', () => {
    const m = muscleSplit([lift('Bench', { sets: 6 }), lift('Fly', { sets: 2 }), lift('Squat', { primary_muscle: 'quads', sets: 8 })]);
    expect(m.map((x) => [x.label, x.sets, x.pct])).toEqual([
      ['Chest', 8, 50],
      ['Quads', 8, 50],
    ]);
  });

  it('personal records beat everything before the period', () => {
    const prs = personalRecords([
      lift('Bench', { best_e1rm: 110, previous_best_e1rm: 105 }),
      lift('Squat', { best_e1rm: 120, previous_best_e1rm: 125 }),
      lift('New', { previous_best_e1rm: null }),
      lift('Row', { best_e1rm: 90, previous_best_e1rm: 80 }),
    ]);
    expect(prs.map((p) => [p.name, p.gainKg])).toEqual([
      ['Row', 10],
      ['Bench', 5],
    ]);
  });
});
