import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import { Drawer } from 'expo-router/drawer';

import { useAuthSession } from '@/hooks/useAuthSession';
import { clearAuthToken } from '@/lib/auth-token';
import { AppDrawerContent } from '@/components/layout/AppDrawerContent';

export default function AppLayout() {
  const { session, loading } = useAuthSession();

  useEffect(() => {
    if (!loading && session?.authenticated === false) {
      clearAuthToken().finally(() => {
        router.replace('/(auth)/sign-in');
      });
    }
  }, [loading, session?.authenticated]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-slate-950">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <Drawer
      screenOptions={{
        headerShown: false,
        drawerType: 'slide',
        drawerStyle: {
          width: 280,
        },
      }}
      drawerContent={(props) => <AppDrawerContent {...props} />}
    />
  );
}
