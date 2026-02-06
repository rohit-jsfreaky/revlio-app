import { Pressable, Text } from 'react-native';

type SelectableCardProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export function SelectableCard({ label, selected, onPress }: SelectableCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`rounded-xl border-2 p-3 ${
        selected
          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
          : 'border-slate-200 dark:border-slate-700'
      }`}>
      <Text
        className={`text-sm font-medium ${
          selected ? 'text-blue-600' : 'text-slate-700 dark:text-slate-300'
        }`}>
        {label}
      </Text>
    </Pressable>
  );
}
