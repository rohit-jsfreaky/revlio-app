import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';

import { AuthShell } from '@/components/auth/AuthShell';
import { AuthCard } from '@/components/auth/AuthCard';
import { SelectableCard } from '@/components/onboarding/SelectableCard';
import { SkillPill } from '@/components/onboarding/SkillPill';
import { StepIndicator } from '@/components/onboarding/StepIndicator';
import { useAuthSession } from '@/hooks/useAuthSession';
import { useSkillsData } from '@/hooks/useSkillsData';
import { apiFetch } from '@/lib/api';

export default function OnboardingScreen() {
  const { session, loading: sessionLoading } = useAuthSession();
  const { skills, positions, categories, loading: skillsLoading } = useSkillsData();

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  const [position, setPosition] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [skillSearch, setSkillSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionLoading && session?.authenticated === false) {
      router.replace('/(auth)/sign-in');
    }
  }, [session?.authenticated, sessionLoading]);

  useEffect(() => {
    if (session?.user?.onboardingCompleted) {
      router.replace('/(app)');
    }
  }, [session?.user?.onboardingCompleted]);

  useEffect(() => {
    if (session?.user?.name && !name) {
      setName(session.user.name ?? '');
    }
    if (session?.user?.avatarUrl && !avatarUrl) {
      setAvatarUrl(session.user.avatarUrl ?? null);
      setAvatarPreview(session.user.avatarUrl ?? null);
    }
  }, [session?.user, name, avatarUrl]);

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      const matchesSearch =
        skillSearch.trim().length === 0 ||
        skill.name.toLowerCase().includes(skillSearch.toLowerCase());
      const matchesCategory = !selectedCategory || skill.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [skills, skillSearch, selectedCategory]);

  const toggleSkill = useCallback((skillId: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    );
  }, []);

  const handleAvatarPick = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow photo access to upload an avatar.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    if (!asset?.uri) return;

    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
      Alert.alert('File too large', 'Please choose an image smaller than 5MB.');
      return;
    }

    const mimeType = asset.mimeType ?? 'image/jpeg';
    if (!mimeType.startsWith('image/')) {
      Alert.alert('Invalid file', 'Please choose an image file.');
      return;
    }

    setAvatarPreview(asset.uri);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        name: asset.fileName ?? `avatar.${mimeType.split('/')[1] ?? 'jpg'}`,
        type: mimeType,
      } as any);

      const response = await apiFetch('/api/mobile/upload/avatar', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Upload failed');
      }

      setAvatarUrl(data.url ?? asset.uri);
      setAvatarPreview(data.url ?? asset.uri);
    } catch (error) {
      Alert.alert('Upload failed', error instanceof Error ? error.message : 'Something went wrong');
      setAvatarPreview(avatarUrl);
    } finally {
      setIsUploading(false);
    }
  }, [avatarUrl]);

  const handleSubmit = useCallback(async () => {
    if (!name.trim()) {
      Alert.alert('Missing name', 'Please enter your name.');
      return;
    }

    if (!position) {
      Alert.alert('Pick a role', 'Please select your current role.');
      return;
    }

    if (selectedSkills.length === 0) {
      Alert.alert('Pick skills', 'Please select at least one skill.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiFetch('/api/mobile/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          bio: bio.trim() || null,
          website: website.trim() || null,
          position,
          skills: selectedSkills,
          avatarUrl,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to complete onboarding');
      }

      Alert.alert('Welcome to Revlio', 'Profile completed successfully.');
      router.replace('/(app)');
    } catch (error) {
      Alert.alert(
        'Onboarding failed',
        error instanceof Error ? error.message : 'Something went wrong'
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [name, bio, website, position, selectedSkills, avatarUrl]);

  const isLoading = sessionLoading || skillsLoading;
  const canProceedStep1 = name.trim().length >= 2;
  const canProceedStep2 = position.length > 0;
  const canProceedStep3 = selectedSkills.length > 0;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-slate-950">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <AuthShell>
      <View className="mb-8 items-center">
        <Text className="text-2xl font-bold text-slate-900 dark:text-white">
          Complete your profile
        </Text>
        <Text className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Help us personalize your experience
        </Text>
      </View>

      <View className="mb-6">
        <StepIndicator step={step} />
      </View>

      <AuthCard>
        {step === 1 ? (
          <View className="gap-5">
            <View className="flex-row items-center gap-2">
              <Feather name="user" size={18} color="#2563eb" />
              <Text className="text-sm font-medium text-blue-600">Basic Information</Text>
            </View>

            <View className="items-center">
              <Pressable onPress={handleAvatarPick} className="items-center">
                <View className="h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-slate-100 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
                  {avatarPreview ? (
                    <Image source={{ uri: avatarPreview }} className="h-full w-full" />
                  ) : (
                    <Feather name="user" size={32} color="#94a3b8" />
                  )}
                  {isUploading ? (
                    <View className="absolute inset-0 items-center justify-center bg-black/50">
                      <ActivityIndicator color="white" />
                    </View>
                  ) : null}
                </View>
                <View className="-mt-8 mr-6 self-end rounded-full bg-blue-600 p-2">
                  <Feather name="camera" size={14} color="white" />
                </View>
                <Text className="mt-2 text-xs text-slate-500">Tap to upload (optional)</Text>
              </Pressable>
            </View>

            <View>
              <Text className="mb-2 text-sm text-slate-600 dark:text-slate-300">
                Display Name *
              </Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor="#94a3b8"
                className="h-12 rounded-xl border border-slate-200 bg-white px-4 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </View>

            <View>
              <Text className="mb-2 text-sm text-slate-600 dark:text-slate-300">Bio</Text>
              <TextInput
                value={bio}
                onChangeText={setBio}
                placeholder="Tell us a bit about yourself"
                placeholderTextColor="#94a3b8"
                multiline
                maxLength={300}
                className="min-h-[96px] rounded-xl border border-slate-200 bg-white px-4 py-3 text-start text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <Text className="mt-1 text-right text-xs text-slate-400">{bio.length}/300</Text>
            </View>

            <View>
              <Text className="mb-2 text-sm text-slate-600 dark:text-slate-300">
                Website / Portfolio
              </Text>
              <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
                <Feather name="globe" size={16} color="#94a3b8" />
                <TextInput
                  value={website}
                  onChangeText={setWebsite}
                  placeholder="https://yoursite.com"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  className="ml-2 flex-1 py-3 text-slate-900 dark:text-white"
                />
              </View>
            </View>
          </View>
        ) : null}

        {step === 2 ? (
          <View className="gap-5">
            <View className="flex-row items-center gap-2">
              <Feather name="briefcase" size={18} color="#2563eb" />
              <Text className="text-sm font-medium text-blue-600">What do you do?</Text>
            </View>

            <Text className="text-sm text-slate-500 dark:text-slate-400">
              Select your current role or position
            </Text>

            <View className="flex-row flex-wrap gap-3">
              {positions.map((pos) => (
                <View key={pos.id} className="w-[48%]">
                  <SelectableCard
                    label={pos.name}
                    selected={position === pos.id}
                    onPress={() => setPosition(pos.id)}
                  />
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {step === 3 ? (
          <View className="gap-5">
            <View className="flex-row items-center gap-2">
              <Feather name="code" size={18} color="#2563eb" />
              <Text className="text-sm font-medium text-blue-600">Your Tech Stack</Text>
            </View>

            <Text className="text-sm text-slate-500 dark:text-slate-400">
              Select the technologies you work with (at least 1)
            </Text>

            {selectedSkills.length > 0 ? (
              <View className="flex-row flex-wrap gap-2">
                {selectedSkills.map((skillId) => {
                  const skill = skills.find((item) => item.id === skillId);
                  if (!skill) return null;
                  return (
                    <SkillPill
                      key={skillId}
                      label={skill.name}
                      onRemove={() => toggleSkill(skillId)}
                    />
                  );
                })}
              </View>
            ) : null}

            <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
              <Feather name="search" size={16} color="#94a3b8" />
              <TextInput
                value={skillSearch}
                onChangeText={setSkillSearch}
                placeholder="Search skills..."
                placeholderTextColor="#94a3b8"
                className="ml-2 flex-1 py-3 text-slate-900 dark:text-white"
              />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
              <View className="flex-row gap-2 px-1">
                <Pressable
                  onPress={() => setSelectedCategory(null)}
                  className={`rounded-full px-3 py-1 ${
                    !selectedCategory ? 'bg-blue-600' : 'bg-slate-100 dark:bg-slate-800'
                  }`}>
                  <Text
                    className={`text-xs font-medium ${
                      !selectedCategory ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}>
                    All
                  </Text>
                </Pressable>
                {categories.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    className={`rounded-full px-3 py-1 ${
                      selectedCategory === cat ? 'bg-blue-600' : 'bg-slate-100 dark:bg-slate-800'
                    }`}>
                    <Text
                      className={`text-xs font-medium ${
                        selectedCategory === cat
                          ? 'text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}>
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View className="max-h-64 rounded-xl border border-slate-200 p-2 dark:border-slate-700">
              <ScrollView nestedScrollEnabled>
                <View className="flex-row flex-wrap gap-2">
                  {filteredSkills.slice(0, 60).map((skill) => {
                    const selected = selectedSkills.includes(skill.id);
                    return (
                      <Pressable
                        key={skill.id}
                        onPress={() => toggleSkill(skill.id)}
                        className={`flex-row items-center rounded-lg border px-3 py-2 ${
                          selected
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}>
                        <Text
                          className={`text-sm ${
                            selected ? 'text-blue-600' : 'text-slate-700 dark:text-slate-300'
                          }`}>
                          {skill.name}
                        </Text>
                        {selected ? (
                          <Feather
                            name="check"
                            size={14}
                            color="#2563eb"
                            style={{ marginLeft: 6 }}
                          />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            </View>

            <Text className="text-center text-xs text-slate-400">
              {selectedSkills.length} skill{selectedSkills.length !== 1 ? 's' : ''} selected
            </Text>
          </View>
        ) : null}
      </AuthCard>

      <View className="mt-6 flex-row items-center justify-between">
        {step > 1 ? (
          <Pressable
            onPress={() => setStep((prev) => prev - 1)}
            className="flex-row items-center rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700">
            <Feather name="arrow-left" size={16} color="#334155" />
            <Text className="ml-2 text-sm text-slate-700 dark:text-slate-200">Back</Text>
          </Pressable>
        ) : (
          <View />
        )}

        {step < 3 ? (
          <Pressable
            onPress={() => setStep((prev) => prev + 1)}
            disabled={(step === 1 && !canProceedStep1) || (step === 2 && !canProceedStep2)}
            className={`flex-row items-center rounded-xl bg-blue-600 px-4 py-2 ${
              (step === 1 && !canProceedStep1) || (step === 2 && !canProceedStep2)
                ? 'opacity-60'
                : ''
            }`}>
            <Text className="text-sm font-medium text-white">Continue</Text>
            <Feather name="arrow-right" size={16} color="white" style={{ marginLeft: 6 }} />
          </Pressable>
        ) : (
          <Pressable
            onPress={handleSubmit}
            disabled={!canProceedStep3 || isSubmitting}
            className={`flex-row items-center rounded-xl bg-blue-600 px-4 py-2 ${
              !canProceedStep3 || isSubmitting ? 'opacity-60' : ''
            }`}>
            {isSubmitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Feather name="check" size={16} color="white" />
            )}
            <Text className="ml-2 text-sm font-medium text-white">Complete Profile</Text>
          </Pressable>
        )}
      </View>
    </AuthShell>
  );
}
