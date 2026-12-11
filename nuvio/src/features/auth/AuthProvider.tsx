import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { isSupabaseConfigured } from '@/lib/env';
import { queryClient } from '@/lib/queryClient';
import { getSupabase } from '@/lib/supabase';

type AuthState = {
  /** False until the stored session has been read from secure storage. */
  ready: boolean;
  configured: boolean;
  session: Session | null;
};

const AuthContext = createContext<AuthState>({ ready: false, configured: false, session: null });

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [state, setState] = useState<AuthState>({ ready: !configured, configured, session: null });

  useEffect(() => {
    if (!configured) return;
    const supabase = getSupabase();
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) setState({ ready: true, configured, session: data.session });
      })
      .catch(() => {
        if (active) setState({ ready: true, configured, session: null });
      });

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      // Never show one account's cached data to another account.
      if (event === 'SIGNED_OUT') queryClient.clear();
      setState({ ready: true, configured, session });
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [configured]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
