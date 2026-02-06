import type { ReactNode } from 'react';
import { View } from 'react-native';

type AuthCardProps = {
  children: ReactNode;
  className?: string;
};

export function AuthCard({ children, className }: AuthCardProps) {
  return (
    <View
      className={`rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-6 shadow-lg ${className ?? ''}`}>
      {children}
    </View>
  );
}
