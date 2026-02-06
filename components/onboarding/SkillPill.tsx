import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

type SkillPillProps = {
  label: string;
  onRemove?: () => void;
};

export function SkillPill({ label, onRemove }: SkillPillProps) {
  return (
    <View className="flex-row items-center rounded-full bg-blue-100 dark:bg-blue-900/30 px-3 py-1">
      <Text className="text-sm text-blue-700 dark:text-blue-300">{label}</Text>
      {onRemove ? (
        <Pressable onPress={onRemove} className="ml-1">
          <Feather name="x" size={12} color="#2563eb" />
        </Pressable>
      ) : null}
    </View>
  );
}
