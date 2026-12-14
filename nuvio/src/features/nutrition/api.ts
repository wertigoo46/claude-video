/**
 * Food diary data: the food library, search, diary entries and custom foods. Everything goes
 * through Row Level Security, so each query only sees the signed-in user's rows plus the
 * built-in library. Entries copy the food's values when logged, so later library changes never
 * rewrite past days.
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { dashboardKey } from '@/features/dashboard/api';
import { getSupabase } from '@/lib/supabase';
import type { FoodDiaryEntryRow, FoodRow, MealType } from '@/types/database';

import { recentFoodIds, rescaleEntry, scaleMacros, type FoodValues, type Macros } from './derive';

/** Every nutrition query key starts with this, so one invalidation refreshes them all. */
export const nutritionKey = (userId: string | undefined) => ['nutrition', userId] as const;

function useUserId(): string | undefined {
  return useAuth().session?.user.id;
}

function refreshDiary(qc: QueryClient, userId: string | undefined) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: [...nutritionKey(userId), 'day'] }),
    qc.invalidateQueries({ queryKey: [...nutritionKey(userId), 'recent'] }),
    qc.invalidateQueries({ queryKey: [...nutritionKey(userId), 'entry'] }),
    qc.invalidateQueries({ queryKey: dashboardKey(userId) }),
  ]);
}

function refreshFoods(qc: QueryClient, userId: string | undefined) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: [...nutritionKey(userId), 'foods'] }),
    qc.invalidateQueries({ queryKey: [...nutritionKey(userId), 'search'] }),
    qc.invalidateQueries({ queryKey: [...nutritionKey(userId), 'recent'] }),
    qc.invalidateQueries({ queryKey: [...nutritionKey(userId), 'favourites'] }),
  ]);
}

// ---------------------------------------------------------------------------
// Diary
// ---------------------------------------------------------------------------

/** All entries of one day, in the order they were logged. */
export function useDiaryDay(dateISO: string) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...nutritionKey(userId), 'day', dateISO],
    enabled: !!userId,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data, error } = await getSupabase()
        .from('food_diary_entries')
        .select('*')
        .eq('user_id', userId!)
        .eq('logged_on', dateISO)
        .order('created_at', { ascending: true })
        .limit(300);
      if (error) throw error;
      return data;
    },
  });
}

export function useEntry(entryId: string | undefined) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...nutritionKey(userId), 'entry', entryId],
    enabled: !!userId && !!entryId,
    queryFn: async () => {
      const { data, error } = await getSupabase().from('food_diary_entries').select('*').eq('id', entryId!).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export type LogFoodInput = { food: FoodRow; servings: number; meal: MealType; dateISO: string };

/** Adds a library food to the diary, copying its values times the servings. */
export function useLogFood() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async ({ food, servings, meal, dateISO }: LogFoodInput) => {
      const m = scaleMacros(food, servings);
      const { data, error } = await getSupabase()
        .from('food_diary_entries')
        .insert({
          user_id: userId!,
          logged_on: dateISO,
          meal_type: meal,
          food_id: food.id,
          name: food.name,
          servings,
          serving_label: food.serving_label,
          serving_grams: food.serving_grams,
          ...m,
          source: 'search',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => refreshDiary(qc, userId),
  });
}

export type QuickAddInput = Macros & { name: string; meal: MealType; dateISO: string };

/** Logs calories (and optional macros) without a library food. */
export function useQuickAdd() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async ({ name, meal, dateISO, ...m }: QuickAddInput) => {
      const { data, error } = await getSupabase()
        .from('food_diary_entries')
        .insert({ user_id: userId!, logged_on: dateISO, meal_type: meal, name, servings: 1, ...m, source: 'manual' })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => refreshDiary(qc, userId),
  });
}

export type UpdateEntryInput = { entry: FoodDiaryEntryRow; servings: number; meal: MealType; dateISO: string };

/** Changes an entry's servings (values stay in proportion), meal or day. */
export function useUpdateEntry() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async ({ entry, servings, meal, dateISO }: UpdateEntryInput) => {
      const m = servings === entry.servings ? {} : { servings, ...rescaleEntry(entry, servings) };
      const { error } = await getSupabase()
        .from('food_diary_entries')
        .update({ ...m, meal_type: meal, logged_on: dateISO })
        .eq('id', entry.id);
      if (error) throw error;
    },
    onSuccess: () => refreshDiary(qc, userId),
  });
}

export function useDeleteEntry() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (entryId: string) => {
      const { error } = await getSupabase().from('food_diary_entries').delete().eq('id', entryId);
      if (error) throw error;
    },
    onSuccess: () => refreshDiary(qc, userId),
  });
}

export type CopyMealInput = { fromDate: string; fromMeal: MealType; toDate: string; toMeal: MealType };

/** Copies one meal to another day or meal. Resolves to the number of entries copied. */
export function useCopyMeal() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (input: CopyMealInput) => {
      const { data, error } = await getSupabase().rpc('copy_meal', {
        p_from_date: input.fromDate,
        p_from_meal: input.fromMeal,
        p_to_date: input.toDate,
        p_to_meal: input.toMeal,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => refreshDiary(qc, userId),
  });
}

// ---------------------------------------------------------------------------
// Foods
// ---------------------------------------------------------------------------

/** Library search (built-in and own foods), ranked by the database. Needs 2+ characters. */
export function useFoodSearch(query: string) {
  const userId = useUserId();
  const q = query.trim();
  return useQuery({
    queryKey: [...nutritionKey(userId), 'search', q.toLowerCase()],
    enabled: !!userId && q.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await getSupabase().rpc('search_foods', { p_query: q, p_limit: 40 });
      if (error) throw error;
      return data;
    },
  });
}

/** Foods the user logged recently, newest first (foods since deleted are skipped). */
export function useRecentFoods() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...nutritionKey(userId), 'recent'],
    enabled: !!userId,
    queryFn: async () => {
      const supabase = getSupabase();
      const { data: entries, error } = await supabase
        .from('food_diary_entries')
        .select('food_id')
        .eq('user_id', userId!)
        .not('food_id', 'is', null)
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      const ids = recentFoodIds(entries, 25);
      if (ids.length === 0) return [];
      const { data: foods, error: foodsError } = await supabase.from('foods').select('*').in('id', ids);
      if (foodsError) throw foodsError;
      const byId = new Map(foods.map((f) => [f.id, f]));
      return ids.map((id) => byId.get(id)).filter((f): f is FoodRow => !!f);
    },
  });
}

// ---------------------------------------------------------------------------
// Favourites
// ---------------------------------------------------------------------------

/** IDs of the user's favourite foods (for the star on the food screen). */
export function useFavouriteIds() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...nutritionKey(userId), 'favourites', 'ids'],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await getSupabase().from('favourite_foods').select('food_id').eq('user_id', userId!).limit(1000);
      if (error) throw error;
      return new Set(data.map((r) => r.food_id));
    },
  });
}

/** The user's favourite foods, most recently starred first. */
export function useFavouriteFoods() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...nutritionKey(userId), 'favourites', 'foods'],
    enabled: !!userId,
    queryFn: async () => {
      const supabase = getSupabase();
      const { data: favs, error } = await supabase
        .from('favourite_foods')
        .select('food_id')
        .eq('user_id', userId!)
        .order('created_at', { ascending: false })
        .limit(1000);
      if (error) throw error;
      if (favs.length === 0) return [];
      const ids = favs.map((f) => f.food_id);
      const { data: foods, error: foodsError } = await supabase.from('foods').select('*').in('id', ids);
      if (foodsError) throw foodsError;
      const byId = new Map(foods.map((f) => [f.id, f]));
      return ids.map((id) => byId.get(id)).filter((f): f is FoodRow => !!f);
    },
  });
}

/** Stars or un-stars a food. */
export function useToggleFavourite() {
  const userId = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ foodId, favourite }: { foodId: string; favourite: boolean }) => {
      const supabase = getSupabase();
      const { error } = favourite
        ? await supabase.from('favourite_foods').upsert({ user_id: userId!, food_id: foodId }, { onConflict: 'user_id,food_id', ignoreDuplicates: true })
        : await supabase.from('favourite_foods').delete().eq('user_id', userId!).eq('food_id', foodId);
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: [...nutritionKey(userId), 'favourites'] }),
  });
}

/** The user's own foods, by name. */
export function useMyFoods() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...nutritionKey(userId), 'foods', 'mine'],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await getSupabase().from('foods').select('*').eq('owner_id', userId!).order('name').limit(500);
      if (error) throw error;
      return data;
    },
  });
}

export function useFood(foodId: string | undefined) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...nutritionKey(userId), 'foods', 'one', foodId],
    enabled: !!userId && !!foodId,
    queryFn: async () => {
      const { data, error } = await getSupabase().from('foods').select('*').eq('id', foodId!).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateFood() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (values: FoodValues) => {
      const { data, error } = await getSupabase()
        .from('foods')
        .insert({ owner_id: userId!, ...values })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => refreshFoods(qc, userId),
  });
}

/** Edits one of the user's foods. Entries already logged keep their values. */
export function useUpdateFood() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: FoodValues }) => {
      const { error } = await getSupabase().from('foods').update(values).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => refreshFoods(qc, userId),
  });
}

/** Deletes one of the user's foods. Entries already logged stay in the diary. */
export function useDeleteFood() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (foodId: string) => {
      const { error } = await getSupabase().from('foods').delete().eq('id', foodId);
      if (error) throw error;
    },
    onSuccess: () => refreshFoods(qc, userId),
  });
}
