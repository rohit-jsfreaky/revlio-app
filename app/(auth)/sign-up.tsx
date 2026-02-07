import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Link, router } from 'expo-router';
import { Feather, FontAwesome } from '@expo/vector-icons';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthShell } from '@/components/auth/AuthShell';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { apiFetch } from '@/lib/api';

export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signInWithGoogle } = useGoogleAuth();

  const handleSubmit = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert('Missing info', 'Please complete all fields.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('Weak password', 'Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiFetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.error || 'Unable to create account');
      }

      const message = data?.resent
        ? 'Verification code resent to your email.'
        : 'Account created! Check your email for the verification code.';

      Alert.alert('Almost there', message);
      router.push({ pathname: '/(auth)/verify-email', params: { email } });
    } catch (error) {
      Alert.alert(
        'Sign up failed',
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
          <Text className="text-2xl font-bold text-slate-900 dark:text-white">
            Create your account
          </Text>
          <Text className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Join the feedback economy platform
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

        <View className="mb-4">
          <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
            <Feather name="lock" size={18} color="#94a3b8" />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Create a password (min 8 chars)"
              placeholderTextColor="#94a3b8"
              secureTextEntry={!showPassword}
              className="ml-2 flex-1 py-3 text-slate-900 dark:text-white"
            />
            <Pressable onPress={() => setShowPassword(!showPassword)} className="ml-2">
              <Feather name={showPassword ? 'eye-off' : 'eye'} size={18} color="#94a3b8" />
            </Pressable>
          </View>
        </View>

        <View className="mb-2">
          <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
            <Feather name="lock" size={18} color="#94a3b8" />
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm your password"
              placeholderTextColor="#94a3b8"
              secureTextEntry={!showConfirmPassword}
              className="ml-2 flex-1 py-3 text-slate-900 dark:text-white"
            />
            <Pressable
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              className="ml-2">
              <Feather name={showConfirmPassword ? 'eye-off' : 'eye'} size={18} color="#94a3b8" />
            </Pressable>
          </View>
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
              <Text className="ml-2 font-medium text-white">Creating account...</Text>
            </View>
          ) : (
            <View className="flex-row items-center">
              <Text className="font-medium text-white">Create account</Text>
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
            Already have an account?
          </Text>
          <Link href="/(auth)/sign-in" asChild>
            <Pressable>
              <Text className="ml-1 text-sm font-medium text-blue-600/80 dark:text-blue-400">
                Sign in
              </Text>
            </Pressable>
          </Link>
        </View>
      </AuthCard>

      <Text className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
        By signing up, you agree to our Terms of Service and Privacy Policy.
      </Text>
    </AuthShell>
  );
}
