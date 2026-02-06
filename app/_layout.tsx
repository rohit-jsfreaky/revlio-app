import '../global.css';

import * as WebBrowser from 'expo-web-browser';
import { Stack } from 'expo-router';
import { KeyboardProvider } from 'react-native-keyboard-controller';

WebBrowser.maybeCompleteAuthSession();

export default function Layout() {
  return (
    <KeyboardProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </KeyboardProvider>
  );
}
