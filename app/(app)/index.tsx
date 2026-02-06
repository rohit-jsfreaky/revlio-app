import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';

import { clearAuthToken } from '@/lib/auth-token';
import { apiFetch } from '@/lib/api';

export default function AppHome() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout errors and still reset the UI.
    } finally {
      await clearAuthToken();
      setIsSigningOut(false);
      router.replace('/(auth)/sign-in');
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-slate-950 px-6">
      <Text className="text-2xl font-semibold text-slate-900 dark:text-white">Welcome to Revlio</Text>
      <Text className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
        This is a placeholder dashboard. We can bring over your real home screen next.
      </Text>

      <Pressable
        onPress={() => router.push('/(app)/onboarding')}
        className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 px-5 py-3">
        <Text className="text-slate-700 dark:text-slate-200">Open onboarding</Text>
      </Pressable>

      <Pressable
        onPress={handleSignOut}
        disabled={isSigningOut}
        className={`mt-3 rounded-xl bg-blue-600 px-5 py-3 ${isSigningOut ? 'opacity-70' : ''}`}>
        {isSigningOut ? (
          <View className="flex-row items-center">
            <ActivityIndicator color="white" />
            <Text className="ml-2 text-white">Signing out...</Text>
          </View>
        ) : (
          <Text className="text-white">Sign out</Text>
        )}
      </Pressable>
    </View>
  );
}
