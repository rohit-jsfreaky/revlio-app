import { useCallback, useState } from 'react';
import { router } from 'expo-router';

import { clearAuthToken } from '@/lib/auth-token';
import { apiFetch } from '@/lib/api';

export function useSignOut() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  const signOut = useCallback(async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore errors; we still clear local auth.
    } finally {
      await clearAuthToken();
      setIsSigningOut(false);
      router.replace('/(auth)/sign-in');
    }
  }, [isSigningOut]);

  return { signOut, isSigningOut };
}
