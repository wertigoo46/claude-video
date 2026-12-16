/**
 * Premium analytics: pure calculations over the rows the database adds up
 * (analytics_series / analytics_lifts). Calendar dates are local "YYYY-MM-DD" strings.
 * Nothing here invents data: when there is too little, the result says so (null).
 */
import { MUSCLE_LABELS } from '@/features/workout/derive';
import { parseISODate, toISODate } from '@/lib/dates';
import type { Equipment, MuscleGroup } from '@/types/database';

export type Range = '3m' | '1y' | 'all';
export type Bucket = 'week' | 'month' | 'quarter' | 'year';
export const RANGE_OPTIONS: readonly { value: Range; label: string }[] = [
  { value: '3m', label: '3 months' },
  { value: '1y', label: '1 year' },
  { value: 'all', label: 'All time' },
];

export type SeriesRow = {
  period_start: string;
  workouts: number;
  active_days: number;
  sets: number;
  volume_kg: number;
  minutes: number;
  nutrition_days: number;
  avg_calories: number | null;
  avg_protein_g: number | null;
  days_near_target: number;
  days_protein_hit: number;
  weigh_ins: number;
  avg_weight_kg: number | null;
  last_weight_kg: number | null;
};

export type LiftRow = {
  exercise_id: string;
  name: string;
  primary_muscle: MuscleGroup;
  equipment: Equipment;
  workouts: number;
  sets: number;
  volume_kg: number;
  first_e1rm: number;
  last_e1rm: number;
  best_e1rm: number;
  best_weight_kg: number;
  best_reps: number;
  best_on: string;
  previous_best_e1rm: number | null;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const day = (iso: string) => parseISODate(iso) ?? new Date(NaN);
const shift = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
const firstOfMonth = (d: Date, monthsBack = 0) => new Date(d.getFullYear(), d.getMonth() - monthsBack, 1);

/** Monday of the week containing `d` (weeks start on Monday, as in the database). */
export function mondayOf(d: Date): Date {
  return shift(d, -((d.getDay() + 6) % 7));
}

export type Window = { from: string | null; to: string };

/**
 * The days a range covers, ending today, and the same length just before it (for
 * "vs previous"). 3 months = the last 13 weeks; 1 year = the last 12 months; all time has no
 * start (the database starts at the first thing logged) and nothing to compare with.
 */
export function rangeWindows(range: Range, today: Date): { current: Window; previous: Window | null } {
  const to = toISODate(today);
  if (range === '3m') {
    const from = shift(mondayOf(today), -12 * 7);
    return { current: { from: toISODate(from), to }, previous: { from: toISODate(shift(from, -13 * 7)), to: toISODate(shift(from, -1)) } };
  }
  if (range === '1y') {
    const from = firstOfMonth(today, 11);
    return { current: { from: toISODate(from), to }, previous: { from: toISODate(firstOfMonth(today, 23)), to: toISODate(shift(from, -1)) } };
  }
  return { current: { from: null, to }, previous: null };
}

/** Bar size for the charts: at most 13 bars. All time grows from months to quarters to years. */
export function chartBucket(range: Range, firstISO: string | null, today: Date): Bucket {
  if (range === '3m') return 'week';
  if (range === '1y' || !firstISO) return 'month';
  const first = day(firstISO);
  const months = (today.getFullYear() - first.getFullYear()) * 12 + today.getMonth() - first.getMonth() + 1;
  if (months <= 12) return 'month';
  if (months <= 36) return 'quarter';
  return 'year';
}

/** Short label under a bar. */
export function periodLabel(bucket: Bucket, iso: string): string {
  const d = day(iso);
  switch (bucket) {
    case 'week':
      return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
    case 'month':
      return MONTHS[d.getMonth()]!;
    case 'quarter':
      return `Q${Math.floor(d.getMonth() / 3) + 1} ’${String(d.getFullYear()).slice(2)}`;
    case 'year':
      return String(d.getFullYear());
  }
}

/** Title of a report period: "Week of 14 Dec 2026" or "December 2026". */
export function periodTitle(kind: 'week' | 'month', iso: string): string {
  const d = day(iso);
  return kind === 'week' ? `Week of ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

/** First and last day of a report period (the last day is never after today), and the period before. */
export function reportWindow(kind: 'week' | 'month', startISO: string, today: Date): { from: string; to: string; previousFrom: string } {
  const start = kind === 'week' ? mondayOf(day(startISO)) : firstOfMonth(day(startISO));
  const end = kind === 'week' ? shift(start, 6) : new Date(start.getFullYear(), start.getMonth() + 1, 0);
  const to = end > today ? today : end;
  const previous = kind === 'week' ? shift(start, -7) : new Date(start.getFullYear(), start.getMonth() - 1, 1);
  return { from: toISODate(start), to: toISODate(to), previousFrom: toISODate(previous) };
}

/** The last `count` report periods, newest first (the current one included). */
export function recentPeriods(kind: 'week' | 'month', today: Date, count = 12): string[] {
  return Array.from({ length: count }, (_, i) =>
    toISODate(kind === 'week' ? shift(mondayOf(today), -7 * i) : firstOfMonth(today, i)),
  );
}

// ---------------------------------------------------------------------------
// Summaries
// ---------------------------------------------------------------------------
const round1 = (n: number) => Math.round(n * 10) / 10;
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

export type Summary = {
  workouts: number;
  sets: number;
  volumeKg: number;
  minutes: number;
  activeDays: number;
  /** Workouts per week over the rows' weeks, one decimal. */
  perWeek: number;
  nutritionDays: number;
  /** Averages over logged days only; null when nothing was logged. */
  avgCalories: number | null;
  avgProteinG: number | null;
  nearTargetPct: number | null;
  proteinHitPct: number | null;
  weighIns: number;
};

/** Totals over a list of periods. `weeks` is how many weeks they cover (for per-week rates). */
export function summarize(rows: readonly SeriesRow[], weeks: number): Summary {
  const sum = (k: keyof SeriesRow) => rows.reduce((s, r) => s + Number(r[k] ?? 0), 0);
  const days = sum('nutrition_days');
  const weighted = (k: 'avg_calories' | 'avg_protein_g') =>
    days > 0 ? rows.reduce((s, r) => s + Number(r[k] ?? 0) * r.nutrition_days, 0) / days : null;
  const kcal = weighted('avg_calories');
  const protein = weighted('avg_protein_g');
  const workouts = sum('workouts');
  return {
    workouts,
    sets: sum('sets'),
    volumeKg: Math.round(sum('volume_kg')),
    minutes: sum('minutes'),
    activeDays: sum('active_days'),
    perWeek: weeks > 0 ? round1(workouts / weeks) : 0,
    nutritionDays: days,
    avgCalories: kcal === null ? null : Math.round(kcal),
    avgProteinG: protein === null ? null : Math.round(protein),
    nearTargetPct: days > 0 ? pct(sum('days_near_target'), days) : null,
    proteinHitPct: days > 0 ? pct(sum('days_protein_hit'), days) : null,
    weighIns: sum('weigh_ins'),
  };
}

/** Weeks between two dates, inclusive of both days (at least 1/7). */
export function weeksBetween(fromISO: string, toISO: string): number {
  const ms = day(toISO).getTime() - day(fromISO).getTime();
  return Math.max(1, Math.round(ms / 86_400_000) + 1) / 7;
}

export type Consistency = { weeks: number; activeWeeks: number; pct: number; streak: number };

/**
 * From weekly rows (oldest first): weeks with at least one workout, and the current streak of
 * such weeks. A week still in progress without a workout doesn't break the streak yet.
 */
export function consistency(weekly: readonly SeriesRow[]): Consistency {
  const active = weekly.filter((r) => r.workouts > 0).length;
  let i = weekly.length - 1;
  if (i >= 0 && weekly[i]!.workouts === 0) i--;
  let streak = 0;
  while (i >= 0 && weekly[i]!.workouts > 0) {
    streak++;
    i--;
  }
  return { weeks: weekly.length, activeWeeks: active, pct: pct(active, weekly.length), streak };
}

export type WeightTrend = { values: number[]; labels: string[]; first: number; last: number; change: number; perWeek: number };

/** Weight trend from period averages. Null with fewer than two periods that have weigh-ins. */
export function weightTrend(rows: readonly SeriesRow[], bucket: Bucket): WeightTrend | null {
  const points = rows.filter((r) => r.weigh_ins > 0 && r.avg_weight_kg !== null);
  if (points.length < 2) return null;
  const first = Number(points[0]!.avg_weight_kg);
  const last = Number(points[points.length - 1]!.avg_weight_kg);
  const weeks = weeksBetween(points[0]!.period_start, points[points.length - 1]!.period_start);
  return {
    values: points.map((p) => Number(p.avg_weight_kg)),
    labels: [periodLabel(bucket, points[0]!.period_start), periodLabel(bucket, points[points.length - 1]!.period_start)],
    first,
    last,
    change: round1(last - first),
    perWeek: Math.round(((last - first) / Math.max(weeks, 1)) * 100) / 100,
  };
}

/** Percent change from `before` to `now`; null when there is nothing to compare with. */
export function change(now: number | null, before: number | null): number | null {
  if (now === null || before === null || before <= 0) return null;
  return Math.round(((now - before) / before) * 100);
}

/** "+12%", "−5%", "same" or null. */
export function formatChange(p: number | null): string | null {
  if (p === null) return null;
  if (p === 0) return 'same';
  return `${p > 0 ? '+' : '−'}${Math.abs(p)}%`;
}

export type StrengthTrend = LiftRow & { changePct: number };

/** Exercises done at least twice in the range, with the change in estimated 1RM, most-trained first. */
export function strengthTrends(lifts: readonly LiftRow[], limit = 5): StrengthTrend[] {
  return lifts
    .filter((l) => l.workouts >= 2 && Number(l.first_e1rm) > 0)
    .slice(0, limit)
    .map((l) => ({ ...l, changePct: Math.round(((Number(l.last_e1rm) - Number(l.first_e1rm)) / Number(l.first_e1rm)) * 100) }));
}

export type MuscleShare = { muscle: MuscleGroup; label: string; sets: number; pct: number };

/** Working sets per main muscle, largest first. */
export function muscleSplit(lifts: readonly LiftRow[]): MuscleShare[] {
  const by = new Map<MuscleGroup, number>();
  for (const l of lifts) by.set(l.primary_muscle, (by.get(l.primary_muscle) ?? 0) + l.sets);
  const total = [...by.values()].reduce((a, b) => a + b, 0);
  return [...by.entries()]
    .map(([muscle, sets]) => ({ muscle, label: MUSCLE_LABELS[muscle], sets, pct: pct(sets, total) }))
    .sort((a, b) => b.sets - a.sets);
}

export type PersonalRecord = LiftRow & { previous: number; gainKg: number };

/** New best estimated 1RM in the period, beating everything logged before it. */
export function personalRecords(lifts: readonly LiftRow[]): PersonalRecord[] {
  return lifts
    .filter((l) => l.previous_best_e1rm !== null && Number(l.best_e1rm) > Number(l.previous_best_e1rm))
    .map((l) => ({ ...l, previous: Number(l.previous_best_e1rm), gainKg: round1(Number(l.best_e1rm) - Number(l.previous_best_e1rm)) }))
    .sort((a, b) => b.gainKg - a.gainKg);
}

/** True when nothing at all was logged in these periods. */
export function isEmpty(rows: readonly SeriesRow[]): boolean {
  return rows.every((r) => r.workouts === 0 && r.nutrition_days === 0 && r.weigh_ins === 0);
}

/** "3 workouts · 5 days of food · 2 weigh-ins", or "Nothing logged". */
export function periodSummary(r: SeriesRow | undefined): string {
  if (!r) return 'Nothing logged';
  const parts = [
    r.workouts > 0 ? `${r.workouts} ${r.workouts === 1 ? 'workout' : 'workouts'}` : null,
    r.nutrition_days > 0 ? `${r.nutrition_days} ${r.nutrition_days === 1 ? 'day' : 'days'} of food` : null,
    r.weigh_ins > 0 ? `${r.weigh_ins} ${r.weigh_ins === 1 ? 'weigh-in' : 'weigh-ins'}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'Nothing logged';
}
