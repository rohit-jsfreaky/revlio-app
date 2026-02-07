import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Alert,
} from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, Tag, Camera, X } from 'lucide-react-native';
import { Chip, Button } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';

import { apiFetch } from '@/lib/api';
import { categoryLabels } from '@/hooks/useHome';

interface ProjectSubmitModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  credits?: number;
}

const categories = Object.keys(categoryLabels);

export function ProjectSubmitModal({
  isVisible,
  onClose,
  onSuccess,
  credits = 0,
}: ProjectSubmitModalProps) {
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [techStack, setTechStack] = useState<string[]>([]);
  const [techInput, setTechInput] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [screenshot, setScreenshot] = useState<string | null>(null);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('');
    setTechStack([]);
    setTechInput('');
    setLiveUrl('');
    setGithubUrl('');
    setScreenshot(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setScreenshot(result.assets[0].uri);
    }
  };

  const addTech = () => {
    if (techInput.trim() && !techStack.includes(techInput.trim())) {
      setTechStack([...techStack, techInput.trim()]);
      setTechInput('');
    }
  };

  const removeTech = (tech: string) => {
    setTechStack(techStack.filter((t) => t !== tech));
  };

  const submitProjectMutation = useMutation({
    mutationFn: async () => {
      let screenshotUrl = null;
      if (screenshot) {
        const formData = new FormData();
        formData.append('file', {
          uri: screenshot,
          name: 'screenshot.jpg',
          type: 'image/jpeg',
        } as any);

        const uploadRes = await apiFetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          screenshotUrl = uploadData.url;
        }
      }

      const res = await apiFetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          category,
          techStack,
          liveUrl: liveUrl || null,
          githubUrl: githubUrl || null,
          screenshotUrl,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to submit project');
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects-feed'] });
      resetForm();
      onSuccess?.();
      onClose();
    },
    onError: (error: Error) => {
      Alert.alert('Error', error.message || 'Failed to submit project. Please try again.');
    },
  });

  const handleSubmit = () => {
    if (!title.trim() || !description.trim() || !category) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    if (credits < 1) {
      Alert.alert(
        'Insufficient Credits',
        'You need at least 1 credit to submit a project. Review other projects to earn credits.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Review Projects', onPress: () => onClose() },
        ]
      );
      return;
    }

    submitProjectMutation.mutate();
  };

  const canSubmit = title.trim() && description.trim() && category && credits >= 1;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={handleClose}>
      <View className="flex-1 bg-black/50">
        <View className="mt-12 flex-1 rounded-t-3xl bg-white">
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-slate-100 px-4 py-3">
            <Text className="text-lg font-bold text-slate-900">Submit Project</Text>
            {!submitProjectMutation.isPending && (
              <TouchableOpacity onPress={handleClose} className="p-2">
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView className="flex-1 px-4 py-4">
            {/* Credits Warning */}
            {credits < 1 && (
              <View className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <Text className="text-sm font-medium text-amber-800">
                  You need at least 1 credit to submit a project
                </Text>
                <Text className="mt-1 text-xs text-amber-600">
                  Review other projects to earn credits
                </Text>
              </View>
            )}

            {/* Title */}
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium text-slate-700">
                Project Title <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="What's your project called?"
                placeholderTextColor="#94a3b8"
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900"
                maxLength={100}
              />
            </View>

            {/* Description */}
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium text-slate-700">
                Description <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Describe what your project does..."
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="min-h-[100px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900"
                maxLength={500}
              />
              <Text className="mt-1 text-right text-xs text-slate-400">
                {description.length}/500
              </Text>
            </View>

            {/* Category */}
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium text-slate-700">
                Category <Text className="text-red-500">*</Text>
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    className={`rounded-full border px-4 py-2 ${
                      category === cat ? 'border-blue-600 bg-blue-600' : 'border-slate-200 bg-white'
                    }`}>
                    <Text
                      className={`text-sm ${category === cat ? 'font-medium text-white' : 'text-slate-600'}`}>
                      {categoryLabels[cat]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Tech Stack */}
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium text-slate-700">Tech Stack</Text>
              <View className="mb-2 flex-row gap-2">
                <TextInput
                  value={techInput}
                  onChangeText={setTechInput}
                  placeholder="e.g., React, Node.js"
                  placeholderTextColor="#94a3b8"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900"
                  onSubmitEditing={addTech}
                />
                <TouchableOpacity
                  onPress={addTech}
                  disabled={!techInput.trim()}
                  className={`rounded-xl px-4 py-3 ${techInput.trim() ? 'bg-blue-600' : 'bg-slate-300'}`}>
                  <Tag size={20} color="#ffffff" />
                </TouchableOpacity>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {techStack.map((tech) => (
                  <Chip key={tech} onClose={() => removeTech(tech)} className="bg-slate-100">
                    {tech}
                  </Chip>
                ))}
              </View>
            </View>

            {/* URLs */}
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium text-slate-700">Links</Text>
              <View className="mb-2 flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <Link size={18} color="#64748b" />
                <TextInput
                  value={liveUrl}
                  onChangeText={setLiveUrl}
                  placeholder="Live URL (optional)"
                  placeholderTextColor="#94a3b8"
                  className="ml-3 flex-1 text-slate-900"
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>
              <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <Text className="font-mono text-sm text-slate-400">github.com/</Text>
                <TextInput
                  value={githubUrl}
                  onChangeText={setGithubUrl}
                  placeholder="username/repo (optional)"
                  placeholderTextColor="#94a3b8"
                  className="ml-2 flex-1 text-slate-900"
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Screenshot */}
            <View className="mb-6">
              <Text className="mb-2 text-sm font-medium text-slate-700">Screenshot</Text>
              <TouchableOpacity
                onPress={pickImage}
                className="items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6">
                {screenshot ? (
                  <Image
                    source={{ uri: screenshot }}
                    className="h-40 w-full rounded-lg"
                    resizeMode="cover"
                  />
                ) : (
                  <>
                    <Camera size={32} color="#94a3b8" />
                    <Text className="mt-2 text-slate-500">Tap to add a screenshot</Text>
                  </>
                )}
              </TouchableOpacity>
              {screenshot && (
                <TouchableOpacity onPress={() => setScreenshot(null)} className="mt-2 self-center">
                  <Text className="text-sm text-red-500">Remove image</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Submit Button */}
            <Button
              mode="contained"
              onPress={handleSubmit}
              loading={submitProjectMutation.isPending}
              disabled={!canSubmit || submitProjectMutation.isPending}
              className="mb-8"
              contentStyle={{ paddingVertical: 8 }}
              buttonColor={canSubmit ? '#2563eb' : '#94a3b8'}>
              {submitProjectMutation.isPending
                ? 'Submitting...'
                : credits < 1
                  ? 'Need More Credits'
                  : 'Submit Project'}
            </Button>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
