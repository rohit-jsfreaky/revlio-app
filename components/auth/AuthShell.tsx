import type { ReactNode } from 'react';
import { Image, Platform, View, Text } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

const logo = require('../../assets/revlio_logo.png');

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <View className="absolute inset-0">
        <View className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-blue-500/10" />
        <View className="absolute -right-16 -top-28 h-72 w-72 rounded-full bg-indigo-500/10" />
        <View className="absolute -bottom-24 -left-12 h-80 w-80 rounded-full bg-sky-500/10" />
      </View>

      <KeyboardAwareScrollView
        className="flex-1"
        bottomOffset={Platform.OS === 'ios' ? 16 : 0}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 16,
          paddingVertical: 40,
        }}>
        <View className="w-full max-w-md self-center">
          <View className="mb-8 flex-row items-center justify-center">
            <Image source={logo} className="h-10 w-10 rounded-xl" />
            <Text className="ml-3 text-2xl font-semibold text-slate-900 dark:text-white">
              Revlio
            </Text>
          </View>

          {children}
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
