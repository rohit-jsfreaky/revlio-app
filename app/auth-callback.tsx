import { useEffect } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { setAuthToken } from '@/lib/auth-token';

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ token?: string; onboarding?: string; error?: string }>();

  useEffect(() => {
    const token = typeof params.token === 'string' ? params.token : null;
    const onboarding = typeof params.onboarding === 'string' ? params.onboarding : null;
    const error = typeof params.error === 'string' ? params.error : null;

    if (error) {
      Alert.alert('Google sign-in failed', error);
      router.replace('/(auth)/sign-in');
      return;
    }

    if (!token) {
      Alert.alert('Google sign-in failed', 'Missing token.');
      router.replace('/(auth)/sign-in');
      return;
    }

    setAuthToken(token).then(() => {
      if (onboarding === '1' || onboarding === 'true') {
        router.replace('/(app)');
      } else {
        router.replace('/(app)/onboarding');
      }
    });
  }, [params.error, params.onboarding, params.token]);

  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-slate-950">
      <ActivityIndicator size="large" color="#2563eb" />
    </View>
  );
}
