import { useCallback, useEffect, useState } from 'react';

import { checkBackend, type BackendStatus } from '@/lib/supabase';

type State = { loading: true; status: null } | { loading: false; status: BackendStatus };

/** Checks the Supabase connection on mount; `retry` checks again. */
export function useBackendStatus() {
  const [state, setState] = useState<State>({ loading: true, status: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void checkBackend().then((status) => {
      // Ignore results that arrive after the screen has gone away or a newer check started.
      if (!cancelled) setState({ loading: false, status });
    });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ loading: true, status: null });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
}
