import { useCallback } from 'react';
import { Alert } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { router } from 'expo-router';

import { apiUrl } from '@/lib/api';
import { setAuthToken } from '@/lib/auth-token';

export function useGoogleAuth() {
  const signInWithGoogle = useCallback(async () => {
    try {
      const redirectUri = AuthSession.makeRedirectUri({ path: 'auth-callback' });
      const authUrl = apiUrl(
        `/api/auth/mobile/google/start?redirect_uri=${encodeURIComponent(redirectUri)}`
      );

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

      if (result.type !== 'success' || !result.url) {
        return;
      }

      const url = new URL(result.url);
      const token = url.searchParams.get('token');
      const onboarding = url.searchParams.get('onboarding');
      const error = url.searchParams.get('error');

      if (error) {
        Alert.alert('Google sign-in failed', error);
        return;
      }

      if (!token) {
        Alert.alert('Google sign-in failed', 'Missing token from redirect.');
        return;
      }

      await setAuthToken(token);

      if (onboarding === '1' || onboarding === 'true') {
        router.replace('/(app)');
      } else {
        router.replace('/(app)/onboarding');
      }
    } catch (err) {
      Alert.alert(
        'Google sign-in failed',
        err instanceof Error ? err.message : 'Something went wrong'
      );
    }
  }, []);

  return { signInWithGoogle };
}
