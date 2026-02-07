import { View, Text, TouchableOpacity } from 'react-native';
import { Zap, Image as ImageIcon, LinkIcon, Tag, Plus } from 'lucide-react-native';
import { Avatar } from 'react-native-paper';

interface UserData {
  id: string;
  name: string | null;
  email: string;
  avatarUrl: string | null;
}

interface PostComposerProps {
  user: UserData | null;
  onOpenModal: () => void;
}

export function PostComposer({ user, onOpenModal }: PostComposerProps) {
  return (
    <View className="border-b border-slate-100 bg-white p-4">
      {/* Header */}
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View className="h-7 w-7 items-center justify-center rounded-full bg-blue-50">
            <Zap size={16} color="#2563eb" />
          </View>
          <View>
            <Text className="text-sm font-semibold text-slate-900">Build Update</Text>
            <Text className="text-xs text-slate-500">
              Share your project and get real feedback.
            </Text>
          </View>
        </View>
        <View className="rounded bg-emerald-50 px-2 py-0.5">
          <Text className="text-[10px] font-semibold text-emerald-700">Live</Text>
        </View>
      </View>

      {/* Composer Input */}
      <View className="flex-row gap-3">
        {user?.avatarUrl ? (
          <Avatar.Image size={40} source={{ uri: user.avatarUrl }} />
        ) : (
          <Avatar.Text
            size={40}
            label={user?.name?.charAt(0)?.toUpperCase() || 'U'}
            className="bg-blue-100"
            labelStyle={{ color: '#1d4ed8', fontWeight: '600' }}
          />
        )}
        <View className="flex-1">
          <TouchableOpacity
            onPress={onOpenModal}
            className="min-h-[72px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Text className="text-sm text-slate-400">
              What did you ship today? Click to submit your project...
            </Text>
          </TouchableOpacity>

          {/* Action Buttons */}
          <View className="mt-3 flex-row items-center justify-between">
            <View className="flex-row items-center gap-1">
              <TouchableOpacity
                onPress={onOpenModal}
                className="h-9 w-9 items-center justify-center rounded-full active:bg-blue-50">
                <ImageIcon size={20} color="#2563eb" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onOpenModal}
                className="h-9 w-9 items-center justify-center rounded-full active:bg-blue-50">
                <LinkIcon size={20} color="#2563eb" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onOpenModal}
                className="h-9 w-9 items-center justify-center rounded-full active:bg-blue-50">
                <Tag size={20} color="#2563eb" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={onOpenModal}
              className="flex-row items-center rounded-full bg-blue-600 px-4 py-2 active:bg-blue-700">
              <Plus size={16} color="#ffffff" />
              <Text className="ml-1 text-sm font-semibold text-white">Publish</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}
