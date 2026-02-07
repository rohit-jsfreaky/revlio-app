import { View, Text, TouchableOpacity } from 'react-native';
import { FolderPlus, Users, TrendingUp } from 'lucide-react-native';

interface EmptyStateProps {
  type: string;
  onOpenModal: () => void;
}

const emptyStates: Record<string, { icon: React.ElementType; title: string; message: string }> = {
  pulse: {
    icon: TrendingUp,
    title: 'No projects yet',
    message: 'Be the first to share your build and start the conversation!',
  },
  circle: {
    icon: Users,
    title: 'Your circle is empty',
    message: 'Follow other builders to see their projects in your feed.',
  },
  momentum: {
    icon: TrendingUp,
    title: 'No trending projects',
    message: 'Check back later for the most popular builds.',
  },
};

export function EmptyState({ type, onOpenModal }: EmptyStateProps) {
  const state = emptyStates[type] || emptyStates.pulse;
  const Icon = state.icon;

  return (
    <View className="items-center px-8 py-16">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <Icon size={32} color="#64748b" />
      </View>
      <Text className="mb-2 text-center text-lg font-semibold text-slate-900">{state.title}</Text>
      <Text className="mb-6 text-center text-sm text-slate-500">{state.message}</Text>
      {type === 'pulse' && (
        <TouchableOpacity
          onPress={onOpenModal}
          className="flex-row items-center rounded-full bg-blue-600 px-5 py-3 active:bg-blue-700">
          <FolderPlus size={18} color="#ffffff" />
          <Text className="ml-2 font-semibold text-white">Submit Project</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
