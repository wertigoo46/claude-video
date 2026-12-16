import type { IconName } from '@/components/icons/Icon';
import type { Database } from '@/types/database';

/** The signed-in user's plan, as `my_plan()` returns it. The server decides `is_premium`. */
export type PlanInfo = Database['public']['Functions']['my_plan']['Returns'][number];

export type PlanState =
  | { kind: 'free' }
  | {
      kind: 'premium';
      /** End of the current period, or null for a grant with no end date. */
      until: Date | null;
      /** Granted by NUVIO (testing or promotion) rather than bought in a store. */
      promotional: boolean;
      /** Store subscription that renews automatically at `until`. */
      renews: boolean;
    }
  | { kind: 'ended'; endedOn: Date | null };

const toDate = (s: string | null): Date | null => {
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
};

/**
 * What to show for a plan. Access always follows the server's `is_premium`; the other fields
 * only shape the wording. A missing row (should not happen) counts as Free.
 */
export function planState(plan: PlanInfo | null | undefined): PlanState {
  if (!plan) return { kind: 'free' };
  if (plan.is_premium) {
    return {
      kind: 'premium',
      until: toDate(plan.current_period_end),
      promotional: plan.store === 'promotional',
      renews: plan.will_renew && plan.status !== 'cancelled' && plan.store !== 'promotional',
    };
  }
  if (plan.tier === 'premium') return { kind: 'ended', endedOn: toDate(plan.current_period_end) };
  return { kind: 'free' };
}

export const formatPlanDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export function planTitle(state: PlanState): string {
  return state.kind === 'premium' ? 'NUVIO Premium' : state.kind === 'ended' ? 'Premium ended' : 'NUVIO Free';
}

/** One line under the plan name. */
export function planDetail(state: PlanState): string {
  switch (state.kind) {
    case 'free':
      return 'All the basics for tracking training, food and weight.';
    case 'premium':
      if (!state.until) return state.promotional ? 'Granted by NUVIO, with no end date.' : 'Active.';
      if (state.promotional) return `Granted by NUVIO until ${formatPlanDate(state.until)}. It doesn't renew and nothing is charged.`;
      return state.renews ? `Renews on ${formatPlanDate(state.until)}.` : `Active until ${formatPlanDate(state.until)}. It won't renew.`;
    case 'ended':
      return `${state.endedOn ? `Ended on ${formatPlanDate(state.endedOn)}. ` : ''}Everything you saved is kept.`;
  }
}

export const PREMIUM_PRICE = 'RM14.90 / month';

export type PlanFeature = { icon: IconName; title: string; text: string; available: boolean };

/** What every account gets. Only lists what the app really does today. */
export const FREE_FEATURES: readonly PlanFeature[] = [
  { icon: 'dumbbell', title: 'Workout plans and library', text: 'Ready-made plans, your own plans and 43 exercises with instructions.', available: true },
  { icon: 'timer', title: 'Live workout tracking', text: 'Sets, reps and weight, a rest timer and your full workout history.', available: true },
  { icon: 'nutrition', title: 'Calorie and macro tracking', text: 'Food search, portions, quick add, your own foods, favourites and recent foods.', available: true },
  { icon: 'trend', title: 'Weight tracking', text: 'Daily weigh-ins with a trend chart and your full weigh-in history.', available: true },
  { icon: 'progress', title: 'Progress overview', text: 'Your last 30 days of weight, training and eating, plus full nutrition history.', available: true },
];

/**
 * What Premium adds, built from the user's own data and the built-in libraries (no paid AI).
 * `available` is true once a feature ships; all of them have since Phase 7.
 */
export const PREMIUM_FEATURES: readonly PlanFeature[] = [
  { icon: 'dumbbell', title: 'Personalised programmes', text: 'A weekly programme from your goal, experience, training days, session length and equipment.', available: true },
  { icon: 'trend', title: 'Progression suggestions', text: 'When to add weight or reps, based on the sets you log.', available: true },
  { icon: 'nutrition', title: 'Meal planner', text: 'Day plans from the food database that fit your calorie and macro targets. Save as many as you like.', available: true },
  { icon: 'progress', title: 'Advanced analytics', text: 'Workout, nutrition and body trends over 3 months, 1 year and all time.', available: true },
  { icon: 'calendar', title: 'Reports', text: 'Weekly and monthly summaries of your training and eating.', available: true },
];

/** True for the server's "this needs Premium" error (SQLSTATE NV403 from require_premium()). */
export function isPremiumRequired(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: unknown; message?: unknown };
  return e.code === 'NV403' || e.message === 'premium_required';
}
