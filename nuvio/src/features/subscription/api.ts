import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { getSupabase } from '@/lib/supabase';

import { planState, type PlanInfo } from './derive';

export const planKey = (userId: string | undefined) => ['plan', userId] as const;

/**
 * The signed-in user's Free / Premium status from the server (`my_plan()`). Refetched when the
 * app comes back to the foreground, so a change made on the server shows up without a restart.
 * It only drives what the app shows: the database enforces Premium on its own.
 */
export function usePlan() {
  const userId = useAuth().session?.user.id;
  const query = useQuery({
    queryKey: planKey(userId),
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async (): Promise<PlanInfo | null> => {
      const { data, error } = await getSupabase().rpc('my_plan');
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  return { ...query, state: query.data === undefined ? undefined : planState(query.data) };
}
