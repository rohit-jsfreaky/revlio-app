import '../global.css';

import * as WebBrowser from 'expo-web-browser';
import { Stack } from 'expo-router';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect } from 'react';
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from 'react-native-paper';
import { QueryClientProvider } from '@tanstack/react-query';

import { queryClient } from '@/lib/query-client';
import { setupReactQueryListeners } from '@/lib/query-setup';
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext';

WebBrowser.maybeCompleteAuthSession();

function RootLayout() {
  const { isDark } = useTheme();

  useEffect(() => {
    return setupReactQueryListeners();
  }, []);

  const theme = isDark
    ? {
        ...MD3DarkTheme,
        colors: {
          ...MD3DarkTheme.colors,
          primary: '#60a5fa',
          secondary: '#38bdf8',
          surface: '#0f172a',
          background: '#020617',
        },
      }
    : {
        ...MD3LightTheme,
        colors: {
          ...MD3LightTheme.colors,
          primary: '#2563eb',
          secondary: '#38bdf8',
          surface: '#ffffff',
          background: '#f8fafc',
        },
      };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <PaperProvider theme={theme}>
          <QueryClientProvider client={queryClient}>
            <Stack screenOptions={{ headerShown: false }} />
          </QueryClientProvider>
        </PaperProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

export default function Layout() {
  return (
    <ThemeProvider>
      <RootLayout />
    </ThemeProvider>
  );
}
