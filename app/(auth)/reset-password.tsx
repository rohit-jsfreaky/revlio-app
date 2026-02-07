import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthShell } from '@/components/auth/AuthShell';
import { apiFetch } from '@/lib/api';

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const emailFromUrl = typeof params.email === 'string' ? params.email : '';

  const [email, setEmail] = useState(emailFromUrl);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (emailFromUrl) {
      setEmail(emailFromUrl);
    }
  }, [emailFromUrl]);

  const handleSubmit = async () => {
    if (!email) {
      Alert.alert('Missing email', 'Please enter your email address.');
      return;
    }

    if (code.length !== 6) {
      Alert.alert('Invalid code', 'Please enter the 6-digit code.');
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
      const response = await apiFetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.error || 'Unable to reset password');
      }

      Alert.alert('Password reset', 'You can sign in with your new password.');
      router.replace('/(auth)/sign-in');
    } catch (error) {
      Alert.alert('Reset failed', error instanceof Error ? error.message : 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <AuthCard>
        <View className="mb-6 items-center">
          <View className="mb-4 h-12 w-12 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
            <Feather name="shield" size={20} color="#34d399" />
          </View>
          <Text className="text-2xl font-bold text-slate-900 dark:text-white">
            Set new password
          </Text>
          <Text className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
            Enter the code and your new password
          </Text>
        </View>

        {!emailFromUrl && (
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
        )}

        {emailFromUrl ? (
          <View className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <Text className="text-xs text-slate-500 dark:text-slate-400">Reset code sent to</Text>
            <Text className="text-sm font-medium text-slate-900 dark:text-white">{email}</Text>
          </View>
        ) : null}

        <View className="mb-4">
          <Text className="mb-2 text-sm text-slate-500 dark:text-slate-400">Reset code</Text>
          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder="6-digit code"
            placeholderTextColor="#94a3b8"
            keyboardType="number-pad"
            maxLength={6}
            className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-center text-lg font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </View>

        <View className="mb-4">
          <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
            <Feather name="lock" size={18} color="#94a3b8" />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="New password (min 8 chars)"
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
              placeholder="Confirm new password"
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
          disabled={isSubmitting || code.length !== 6}
          className={`h-12 w-full items-center justify-center rounded-xl bg-blue-600/90 ${
            isSubmitting || code.length !== 6 ? 'opacity-60' : ''
          }`}>
          {isSubmitting ? (
            <View className="flex-row items-center">
              <ActivityIndicator color="white" />
              <Text className="ml-2 font-medium text-white">Resetting...</Text>
            </View>
          ) : (
            <View className="flex-row items-center">
              <Text className="font-medium text-white">Reset password</Text>
              <Feather name="arrow-right" size={16} color="white" style={{ marginLeft: 8 }} />
            </View>
          )}
        </Pressable>

        <View className="mt-6 items-center">
          <Link href="/(auth)/forgot-password" asChild>
            <Pressable>
              <Text className="text-sm font-medium text-blue-600/80 dark:text-blue-400">
                ← Request new code
              </Text>
            </Pressable>
          </Link>
        </View>
      </AuthCard>
    </AuthShell>
  );
}
