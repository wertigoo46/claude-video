/**
 * Pure calculations for the Progress tab (Free): the last 30 days of weight, training and
 * eating, and the full weight and nutrition history lists. Dates are the device's local
 * calendar dates, like the diary and weight log. Longer ranges are Premium (features/analytics).
 */
import { addDays, sessionMinutes } from '@/features/dashboard/derive';
import { totalVolume } from '@/features/workout/derive';
import { parseISODate, toISODate } from '@/lib/dates';
import type { DailyNutritionRow, WeightLogRow, WorkoutSessionRow, WorkoutSetRow } from '@/types/database';

/** Days covered by the Free overview. */
export const OVERVIEW_DAYS = 30;

/** First and last calendar day (inclusive) of the `days`-day window ending today. */
export function windowRange(today: Date, days = OVERVIEW_DAYS): { from: string; to: string } {
  return { from: toISODate(addDays(today, -(days - 1))), to: toISODate(today) };
}

// ---------------------------------------------------------------------------
// Training
// ---------------------------------------------------------------------------
export type TrainingSummary = {
  workouts: number;
  minutes: number;
  /** Working sets (warm-ups not counted). */
  sets: number;
  volumeKg: number;
  /** Different calendar days with a finished workout. */
  activeDays: number;
  /** Workouts per week over the window, one decimal. */
  perWeek: number;
};

export function trainingSummary(
  sessions: readonly Pick<WorkoutSessionRow, 'id' | 'status' | 'started_at' | 'completed_at'>[],
  sets: readonly Pick<WorkoutSetRow, 'session_id' | 'weight_kg' | 'reps' | 'is_warmup'>[],
  days = OVERVIEW_DAYS,
): TrainingSummary {
  const done = sessions.filter((s) => s.status === 'completed');
  const ids = new Set(done.map((s) => s.id));
  const mine = sets.filter((s) => ids.has(s.session_id));
  return {
    workouts: done.length,
    minutes: done.reduce((m, s) => m + sessionMinutes(s), 0),
    sets: mine.filter((s) => !s.is_warmup).length,
    volumeKg: totalVolume(mine),
    activeDays: new Set(done.map((s) => toISODate(new Date(s.started_at)))).size,
    perWeek: Math.round((done.length / (days / 7)) * 10) / 10,
  };
}

// ---------------------------------------------------------------------------
// Nutrition
// ---------------------------------------------------------------------------
export type NutritionSummary = {
  daysLogged: number;
  /** Averages over the days with something logged (empty days would drag them down). */
  avgCalories: number;
  avgProteinG: number;
  avgCarbsG: number;
  avgFatG: number;
  /** Logged days within ±10% of the calorie target. */
  daysOnTarget: number;
};

export function nutritionSummary(rows: readonly DailyNutritionRow[], from: string, to: string, calorieTarget: number): NutritionSummary {
  const days = rows.filter((r) => r.logged_on >= from && r.logged_on <= to && Number(r.entry_count) > 0);
  const n = days.length;
  const avg = (f: (r: DailyNutritionRow) => number) => (n ? days.reduce((s, r) => s + f(r), 0) / n : 0);
  return {
    daysLogged: n,
    avgCalories: Math.round(avg((r) => Number(r.calories))),
    avgProteinG: Math.round(avg((r) => Number(r.protein_g))),
    avgCarbsG: Math.round(avg((r) => Number(r.carbs_g))),
    avgFatG: Math.round(avg((r) => Number(r.fat_g))),
    daysOnTarget: calorieTarget > 0 ? days.filter((r) => Math.abs(Number(r.calories) - calorieTarget) <= calorieTarget * 0.1).length : 0,
  };
}

/** Calories per day for the last `days` days, oldest first, 0 for days with nothing logged. */
export function calorieBars(rows: readonly DailyNutritionRow[], today: Date, days = 14): { label: string; date: string; value: number }[] {
  const byDay = new Map(rows.map((r) => [r.logged_on, Number(r.calories)]));
  return Array.from({ length: days }, (_, i) => {
    const d = addDays(today, i - (days - 1));
    const iso = toISODate(d);
    return { label: String(d.getDate()), date: iso, value: byDay.get(iso) ?? 0 };
  });
}

// ---------------------------------------------------------------------------
// Weight
// ---------------------------------------------------------------------------
export type WeightEntry = { id: string; date: string; kg: number; changeKg: number | null };

/** Every weigh-in, newest first, with the change since the one before it. */
export function weightHistory(rows: readonly Pick<WeightLogRow, 'id' | 'measured_on' | 'weight_kg'>[]): WeightEntry[] {
  const asc = [...rows].sort((a, b) => a.measured_on.localeCompare(b.measured_on));
  return asc
    .map((r, i) => {
      const prev = asc[i - 1];
      const kg = Number(r.weight_kg);
      return { id: r.id, date: r.measured_on, kg, changeKg: prev ? Math.round((kg - Number(prev.weight_kg)) * 10) / 10 : null };
    })
    .reverse();
}

/** "Mon 14 Dec 2026" for history rows. */
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** Built by hand so it reads the same on every JavaScript engine. */
export function longDate(iso: string): string {
  const d = parseISODate(iso);
  return d ? `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : iso;
}

