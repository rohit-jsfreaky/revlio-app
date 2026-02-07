import { View } from 'react-native';

type StepIndicatorProps = {
  step: number;
  total?: number;
};

export function StepIndicator({ step, total = 3 }: StepIndicatorProps) {
  return (
    <View className="flex-row items-center justify-center gap-2">
      {Array.from({ length: total }, (_, index) => {
        const current = index + 1;
        const isActive = current === step;
        const isComplete = current < step;
        return (
          <View
            key={current}
            className={`h-2 w-12 rounded-full ${
              isActive
                ? 'bg-blue-600'
                : isComplete
                  ? 'bg-blue-400'
                  : 'bg-slate-200 dark:bg-slate-700'
            }`}
          />
        );
      })}
    </View>
  );
}
