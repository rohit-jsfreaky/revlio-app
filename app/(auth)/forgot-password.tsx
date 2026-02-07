import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Link, router } from 'expo-router';
import { Feather } from '@expo/vector-icons';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthShell } from '@/components/auth/AuthShell';
import { apiFetch } from '@/lib/api';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email) {
      Alert.alert('Missing email', 'Please enter your email address.');
      return;
    }

    setIsSubmitting(true);

    try {
      await apiFetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      Alert.alert('Check your inbox', 'If this email exists, a reset code has been sent.');
      router.push({ pathname: '/(auth)/reset-password', params: { email } });
    } catch {
      Alert.alert('Something went wrong', 'Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <AuthCard>
        <View className="mb-6 items-center">
          <View className="mb-4 h-12 w-12 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950/40">
            <Feather name="key" size={20} color="#60a5fa" />
          </View>
          <Text className="text-2xl font-bold text-slate-900 dark:text-white">
            Forgot password?
          </Text>
          <Text className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
            No worries, we&apos;ll send you reset instructions
          </Text>
        </View>

        <View className="mb-4">
          <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
            <Feather name="mail" size={18} color="#94a3b8" />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="#94a3b8"
              autoCapitalize="none"
              keyboardType="email-address"
              className="ml-2 flex-1 py-3 text-slate-900 dark:text-white"
            />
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
              <Text className="ml-2 font-medium text-white">Sending...</Text>
            </View>
          ) : (
            <View className="flex-row items-center">
              <Text className="font-medium text-white">Send reset code</Text>
              <Feather name="arrow-right" size={16} color="white" style={{ marginLeft: 8 }} />
            </View>
          )}
        </Pressable>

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
