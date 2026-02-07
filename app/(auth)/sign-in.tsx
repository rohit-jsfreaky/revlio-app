import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Link, router } from 'expo-router';
import { Feather, FontAwesome } from '@expo/vector-icons';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthShell } from '@/components/auth/AuthShell';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { setAuthToken } from '@/lib/auth-token';
import { apiFetch } from '@/lib/api';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signInWithGoogle } = useGoogleAuth();

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Missing info', 'Please enter your email and password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiFetch('/api/auth/mobile/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorMessage = typeof data?.error === 'string' ? data.error : '';
        if (errorMessage.toLowerCase().includes('verify')) {
          Alert.alert('Verify email', 'Please verify your email first.');
          router.push({ pathname: '/(auth)/verify-email', params: { email } });
          return;
        }

        throw new Error(data?.error || 'Unable to sign in');
      }

      if (data?.token) {
        await setAuthToken(data.token);
      }

      Alert.alert('Welcome back!', 'You are signed in.');

      if (data.onboardingCompleted === false) {
        router.replace('/(app)/onboarding');
      } else {
        router.replace('/(app)');
      }
    } catch (error) {
      Alert.alert(
        'Sign in failed',
        error instanceof Error ? error.message : 'Something went wrong'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <AuthCard>
        <View className="mb-6 items-center">
          <Text className="text-2xl font-bold text-slate-900 dark:text-white">Welcome back</Text>
          <Text className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Sign in to your account
          </Text>
        </View>

        <View className="mb-4">
          <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
            <Feather name="mail" size={18} color="#94a3b8" />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              keyboardType="email-address"
              className="ml-2 flex-1 py-3 text-slate-900 dark:text-white"
            />
          </View>
        </View>

        <View className="mb-2">
          <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
            <Feather name="lock" size={18} color="#94a3b8" />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Your password"
              placeholderTextColor="#94a3b8"
              secureTextEntry={!showPassword}
              className="ml-2 flex-1 py-3 text-slate-900 dark:text-white"
            />
            <Pressable onPress={() => setShowPassword(!showPassword)} className="ml-2">
              <Feather name={showPassword ? 'eye-off' : 'eye'} size={18} color="#94a3b8" />
            </Pressable>
          </View>
        </View>

        <View className="mb-4 items-end">
          <Link href="/(auth)/forgot-password" asChild>
            <Pressable>
              <Text className="text-sm text-slate-500 dark:text-slate-400">Forgot password?</Text>
            </Pressable>
          </Link>
        </View>

        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          className={`h-12 w-full items-center justify-center rounded-xl bg-blue-600/90 ${
            isSubmitting ? 'opacity-70' : ''
          }`}>
          {isSubmitting ? (
            <View className="flex-row items-center">
              <ActivityIndicator color="white" />
              <Text className="ml-2 font-medium text-white">Signing in...</Text>
            </View>
          ) : (
            <View className="flex-row items-center">
              <Text className="font-medium text-white">Sign in</Text>
              <Feather name="arrow-right" size={16} color="white" style={{ marginLeft: 8 }} />
            </View>
          )}
        </Pressable>

        <View className="my-6 flex-row items-center">
          <View className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <Text className="mx-3 text-xs uppercase text-slate-400">or</Text>
          <View className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </View>

        <Pressable
          onPress={signInWithGoogle}
          className="h-12 w-full flex-row items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <FontAwesome name="google" size={18} color="#6b7280" />
          <Text className="ml-2 text-slate-700 dark:text-slate-200">Continue with Google</Text>
        </Pressable>

        <View className="mt-6 flex-row justify-center">
          <Text className="text-sm text-slate-500 dark:text-slate-400">
            Don&apos;t have an account?
          </Text>
          <Link href="/(auth)/sign-up" asChild>
            <Pressable>
              <Text className="ml-1 text-sm font-medium text-blue-600/80 dark:text-blue-400">
                Create account
              </Text>
            </Pressable>
          </Link>
        </View>
      </AuthCard>
    </AuthShell>
  );
}
