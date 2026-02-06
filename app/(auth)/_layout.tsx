import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, router } from 'expo-router';

import { useAuthSession } from '@/hooks/useAuthSession';

export default function AuthLayout() {
  const { session, loading } = useAuthSession();

  useEffect(() => {
    if (!loading && session?.authenticated) {
      router.replace('/(app)');
    }
  }, [loading, session?.authenticated]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-slate-950">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
