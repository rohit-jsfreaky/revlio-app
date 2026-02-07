import { useCallback, useEffect, useState } from 'react';

import { apiFetch } from '@/lib/api';

type SessionUser = {
  id?: string;
  name?: string | null;
  email?: string;
  avatarUrl?: string | null;
  position?: string | null;
  onboardingCompleted?: boolean | null;
};

type SessionResponse = {
  authenticated: boolean;
  user?: SessionUser | null;
};

export function useAuthSession(autoLoad = true) {
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [loading, setLoading] = useState(autoLoad);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiFetch('/api/auth/mobile/session');
      const data = (await response.json()) as SessionResponse;
      setSession(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load session';
      setError(message);
      setSession(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) {
      refresh();
    }
  }, [autoLoad, refresh]);

  return { session, loading, error, refresh };
}
