/**
 * Meal plan data. Saving goes through save_meal_plan(), which checks Premium and computes every
 * value on the server. Reading and deleting saved plans always work, Premium or not.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { dashboardKey } from '@/features/dashboard/api';
import { nutritionKey } from '@/features/nutrition/api';
import { getSupabase } from '@/lib/supabase';
import type { MealPlanItemRow, MealPlanRow } from '@/types/database';

import { toSavePayload, type MealPlanDraft, type PlanFood } from './generate';
import { TEMPLATE_FOOD_NAMES } from './templates';

export const mealPlanKey = (userId: string | undefined) => ['meal-plans', userId] as const;

function useUserId(): string | undefined {
  return useAuth().session?.user.id;
}

/** The built-in foods the meal templates use. */
export function usePlannerFoods() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...mealPlanKey(userId), 'foods'],
    enabled: !!userId,
    staleTime: 60 * 60_000,
    queryFn: async (): Promise<PlanFood[]> => {
      const { data, error } = await getSupabase()
        .from('foods')
        .select('id, name, serving_label, serving_grams, calories, protein_g, carbs_g, fat_g')
        .is('owner_id', null)
        .in('name', [...TEMPLATE_FOOD_NAMES]);
      if (error) throw error;
      return data.map((f) => ({ ...f, calories: Number(f.calories), protein_g: Number(f.protein_g), carbs_g: Number(f.carbs_g), fat_g: Number(f.fat_g) }));
    },
  });
}

export type MealPlanSummary = MealPlanRow & { days: number; avgCalories: number; avgProteinG: number };

/** Saved plans, newest first, with their average day. */
export function useMealPlans() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...mealPlanKey(userId), 'list'],
    enabled: !!userId,
    queryFn: async (): Promise<MealPlanSummary[]> => {
      const supabase = getSupabase();
      const { data: plans, error } = await supabase
        .from('meal_plans')
        .select('*')
        .eq('user_id', userId!)
        .order('created_at', { ascending: false })
        .limit(500);
      if (error) throw error;
      if (plans.length === 0) return [];
      const { data: items, error: itemsError } = await supabase
        .from('meal_plan_items')
        .select('meal_plan_id, day_index, calories, protein_g')
        .in(
          'meal_plan_id',
          plans.map((p) => p.id),
        )
        .limit(10000);
      if (itemsError) throw itemsError;
      return plans.map((p) => {
        const mine = items.filter((i) => i.meal_plan_id === p.id);
        const days = Math.max(1, new Set(mine.map((i) => i.day_index)).size);
        const total = (k: 'calories' | 'protein_g') => mine.reduce((s, i) => s + Number(i[k]), 0);
        return { ...p, days, avgCalories: Math.round(total('calories') / days), avgProteinG: Math.round(total('protein_g') / days) };
      });
    },
  });
}

/** One saved plan with its meals in day order. */
export function useMealPlan(planId: string | undefined) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...mealPlanKey(userId), 'one', planId],
    enabled: !!userId && !!planId,
    queryFn: async (): Promise<{ plan: MealPlanRow; items: MealPlanItemRow[] } | null> => {
      const supabase = getSupabase();
      const { data: plan, error } = await supabase.from('meal_plans').select('*').eq('id', planId!).maybeSingle();
      if (error) throw error;
      if (!plan) return null;
      const { data: items, error: itemsError } = await supabase
        .from('meal_plan_items')
        .select('*')
        .eq('meal_plan_id', planId!)
        .order('day_index')
        .order('position')
        .limit(100);
      if (itemsError) throw itemsError;
      return { plan, items };
    },
  });
}

export type SaveMealPlanInput = { name: string; draft: MealPlanDraft; preferences: MealPlanRow['preferences'] };

export function useSaveMealPlan() {
  const userId = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, draft, preferences }: SaveMealPlanInput) => {
      const { data, error } = await getSupabase().rpc('save_meal_plan', { p_name: name, p_preferences: preferences, p_meals: toSavePayload(draft) });
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [...mealPlanKey(userId), 'list'] }),
  });
}

export function useDeleteMealPlan() {
  const userId = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (planId: string) => {
      const { error } = await getSupabase().from('meal_plans').delete().eq('id', planId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: mealPlanKey(userId) }),
  });
}

/**
 * Logs planned meals to the diary on `dateISO`, one diary entry per food, with the values saved
 * in the plan. This is ordinary diary use, so it works with or without Premium.
 */
export function useLogPlannedMeals() {
  const userId = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ items, dateISO }: { items: readonly MealPlanItemRow[]; dateISO: string }) => {
      const rows = items.flatMap((item) =>
        item.ingredients.map((i) => ({
          user_id: userId!,
          logged_on: dateISO,
          meal_type: item.meal_type,
          food_id: i.food_id,
          name: i.name,
          servings: Number(i.servings),
          serving_label: i.serving_label,
          serving_grams: i.serving_grams,
          calories: Number(i.calories),
          protein_g: Number(i.protein_g),
          carbs_g: Number(i.carbs_g),
          fat_g: Number(i.fat_g),
          source: 'meal_plan' as const,
        })),
      );
      if (rows.length === 0) return 0;
      const { error } = await getSupabase().from('food_diary_entries').insert(rows);
      if (error) throw error;
      return rows.length;
    },
    onSuccess: () =>
      Promise.all([qc.invalidateQueries({ queryKey: nutritionKey(userId) }), qc.invalidateQueries({ queryKey: dashboardKey(userId) })]),
  });
}
