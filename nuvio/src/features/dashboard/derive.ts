/**
 * Pure calculations behind the Home dashboard. All dates are the device's local calendar dates,
 * the same convention the diary and weight log use.
 */
import { parseISODate, toISODate } from '@/lib/dates';
import type { DailyNutritionRow, WeightLogRow, WorkoutSessionRow } from '@/types/database';

const DAY_MS = 24 * 60 * 60 * 1000;
export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

/** Local midnight of the Monday that starts the week containing `date`. */
export function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const sinceMonday = (d.getDay() + 6) % 7; // getDay: Sunday = 0
  d.setDate(d.getDate() - sinceMonday);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

// ---------------------------------------------------------------------------
// Nutrition
// ---------------------------------------------------------------------------
export type DayTotals = { calories: number; proteinG: number; carbsG: number; fatG: number; entries: number };

export const emptyDay: DayTotals = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, entries: 0 };

export function dayTotals(row: DailyNutritionRow | null | undefined): DayTotals {
  if (!row) return emptyDay;
  return {
    calories: Number(row.calories),
    proteinG: Number(row.protein_g),
    carbsG: Number(row.carbs_g),
    fatG: Number(row.fat_g),
    entries: Number(row.entry_count),
  };
}

/** Calories left today (negative when over). */
export function caloriesLeft(eaten: number, target: number): { left: number; over: boolean } {
  const left = Math.round(target - eaten);
  return { left, over: left < 0 };
}

// ---------------------------------------------------------------------------
// Weight
// ---------------------------------------------------------------------------
export type WeightPoint = { date: string; kg: number };

export type WeightTrend = {
  latest: WeightPoint;
  /** Change from the comparison point to the latest weigh-in (kg, one decimal). */
  change: number | null;
  /** Whole days between the comparison point and the latest weigh-in. */
  changeDays: number | null;
  loggedToday: boolean;
  /** Oldest first, for the chart. */
  points: WeightPoint[];
};

/**
 * Summarises weigh-ins (any order). The change compares the latest entry with the newest entry
 * at least `windowDays` older; with no such entry, with the oldest one. Null with fewer than two.
 */
export function weightTrend(rows: readonly WeightLogRow[], today: Date, windowDays = 30): WeightTrend | null {
  const points = rows
    .map((r) => ({ date: r.measured_on, kg: Number(r.weight_kg) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const latest = points[points.length - 1];
  if (!latest) return null;

  const latestDate = parseISODate(latest.date)!;
  const cutoff = toISODate(addDays(latestDate, -windowDays));
  const older = points.slice(0, -1);
  const base = [...older].reverse().find((p) => p.date <= cutoff) ?? older[0];
  const change = base ? Math.round((latest.kg - base.kg) * 10) / 10 : null;
  const changeDays = base ? Math.round((latestDate.getTime() - parseISODate(base.date)!.getTime()) / DAY_MS) : null;

  return { latest, change, changeDays, loggedToday: latest.date === toISODate(today), points };
}

// ---------------------------------------------------------------------------
// Training
// ---------------------------------------------------------------------------
export type WeekDay = { label: string; date: string; minutes: number; workouts: number };

/** Minutes of a completed session, or 0. Clamped so a session left open overnight can't dominate. */
export function sessionMinutes(s: Pick<WorkoutSessionRow, 'status' | 'started_at' | 'completed_at'>): number {
  if (s.status !== 'completed' || !s.completed_at) return 0;
  const ms = new Date(s.completed_at).getTime() - new Date(s.started_at).getTime();
  return Math.min(Math.max(Math.round(ms / 60000), 0), 300);
}

/** Completed workouts per day, Monday to Sunday, for the week starting `weekStart`. */
export function weekActivity(sessions: readonly WorkoutSessionRow[], weekStart: Date): WeekDay[] {
  const days: WeekDay[] = WEEKDAY_LABELS.map((label, i) => ({
    label,
    date: toISODate(addDays(weekStart, i)),
    minutes: 0,
    workouts: 0,
  }));
  for (const s of sessions) {
    if (s.status !== 'completed') continue;
    const day = days.find((d) => d.date === toISODate(new Date(s.started_at)));
    if (!day) continue;
    day.workouts += 1;
    day.minutes += sessionMinutes(s);
  }
  return days;
}

export type TodayTraining =
  | { kind: 'in_progress'; name: string; startedAt: string }
  | { kind: 'done'; name: string; minutes: number; count: number }
  | { kind: 'none' };

export function todayTraining(sessions: readonly WorkoutSessionRow[], today: Date): TodayTraining {
  const open = sessions.find((s) => s.status === 'in_progress');
  if (open) return { kind: 'in_progress', name: open.name, startedAt: open.started_at };
  const iso = toISODate(today);
  const done = sessions.filter((s) => s.status === 'completed' && toISODate(new Date(s.started_at)) === iso);
  const last = done[done.length - 1];
  if (!last) return { kind: 'none' };
  return { kind: 'done', name: last.name, minutes: done.reduce((m, s) => m + sessionMinutes(s), 0), count: done.length };
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------
const KG_PER_LB = 0.45359237;

/** "+0.8 kg", "−1.2 lb", "No change". Uses a real minus sign. */
export function formatWeightChange(kg: number, units: 'metric' | 'imperial'): string {
  const value = units === 'metric' ? kg : kg / KG_PER_LB;
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return 'No change';
  const unit = units === 'metric' ? 'kg' : 'lb';
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded).toFixed(1)} ${unit}`;
}

/** Whether a weight change moves toward the user's goal (for colouring), or null if neutral. */
export function changeIsProgress(kg: number, goal: 'lose_fat' | 'maintain' | 'build_muscle' | undefined): boolean | null {
  if (!goal || goal === 'maintain' || Math.abs(kg) < 0.05) return null;
  return goal === 'lose_fat' ? kg < 0 : kg > 0;
}

/** "11 Dec" for chart labels. */
export function shortDate(iso: string): string {
  const d = parseISODate(iso);
  return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : iso;
}
