import type { ReactNode } from 'react';
import { View } from 'react-native';

type AuthCardProps = {
  children: ReactNode;
  className?: string;
};

export function AuthCard({ children, className }: AuthCardProps) {
  return (
    <View
      className={`rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900/80 ${className ?? ''}`}>
      {children}
    </View>
  );
}
