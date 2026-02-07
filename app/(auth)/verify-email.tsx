import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthShell } from '@/components/auth/AuthShell';
import { useCountdown } from '@/hooks/useCountdown';
import { apiFetch } from '@/lib/api';

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const emailFromUrl = typeof params.email === 'string' ? params.email : '';

  const [email, setEmail] = useState(emailFromUrl);
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const { seconds: resendCooldown, start: startCooldown } = useCountdown(0);

  useEffect(() => {
    if (emailFromUrl) {
      setEmail(emailFromUrl);
    }
  }, [emailFromUrl]);

  const handleSubmit = async () => {
    if (!email) {
      Alert.alert('Missing email', 'Please enter your email.');
      return;
    }

    if (code.length !== 6) {
      Alert.alert('Invalid code', 'Please enter the 6-digit code.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiFetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.error || 'Unable to verify email');
      }

      Alert.alert('Verified', 'Email verified successfully. You can sign in now.');
      router.replace('/(auth)/sign-in');
    } catch (error) {
      Alert.alert(
        'Verification failed',
        error instanceof Error ? error.message : 'Something went wrong'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email || resendCooldown > 0) return;

    setIsResending(true);

    try {
      const response = await apiFetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.error || 'Unable to resend code');
      }

      Alert.alert('Sent', 'Verification code sent.');
      startCooldown(60);
    } catch (error) {
      Alert.alert('Resend failed', error instanceof Error ? error.message : 'Something went wrong');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthShell>
      <AuthCard>
        <View className="mb-6 items-center">
          <View className="mb-4 h-12 w-12 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40">
            <Feather name="mail" size={20} color="#60a5fa" />
          </View>
          <Text className="text-2xl font-bold text-slate-900 dark:text-white">
            Verify your email
          </Text>
          <Text className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
            {email ? `We sent a code to ${email}` : 'Enter your email and the verification code'}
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

        <View className="mb-4">
          <Text className="mb-2 text-sm text-slate-500 dark:text-slate-400">Verification code</Text>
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

        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting || code.length !== 6}
          className={`h-12 w-full items-center justify-center rounded-xl bg-blue-600/90 ${
            isSubmitting || code.length !== 6 ? 'opacity-60' : ''
          }`}>
          {isSubmitting ? (
            <View className="flex-row items-center">
              <ActivityIndicator color="white" />
              <Text className="ml-2 font-medium text-white">Verifying...</Text>
            </View>
          ) : (
            <View className="flex-row items-center">
              <Text className="font-medium text-white">Verify email</Text>
              <Feather name="arrow-right" size={16} color="white" style={{ marginLeft: 8 }} />
            </View>
          )}
        </Pressable>

        <View className="mt-6 items-center">
          <Text className="text-sm text-slate-500 dark:text-slate-400">
            Didn&apos;t receive the code?
          </Text>
          <Pressable
            onPress={handleResend}
            disabled={isResending || resendCooldown > 0 || !email}
            className="mt-2 flex-row items-center">
            {isResending ? (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color="#60a5fa" />
                <Text className="ml-2 text-sm text-blue-600/80 dark:text-blue-400">Sending...</Text>
              </View>
            ) : resendCooldown > 0 ? (
              <Text className="text-sm text-slate-400">Resend in {resendCooldown}s</Text>
            ) : (
              <Text className="text-sm font-medium text-blue-600/80 dark:text-blue-400">
                Resend code
              </Text>
            )}
          </Pressable>
        </View>

        <View className="mt-6 items-center">
          <Link href="/(auth)/sign-in" asChild>
            <Pressable>
              <Text className="text-sm font-medium text-blue-600/80 dark:text-blue-400">
                ← Back to sign in
              </Text>
            </Pressable>
          </Link>
        </View>
      </AuthCard>
    </AuthShell>
  );
}
