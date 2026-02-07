import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager } from '@tanstack/react-query';

export function setupReactQueryListeners() {
  const netInfoUnsubscribe = NetInfo.addEventListener((state) => {
    onlineManager.setOnline(Boolean(state.isConnected));
  });

  const appStateSubscription = AppState.addEventListener('change', (state) => {
    focusManager.setFocused(state === 'active');
  });

  return () => {
    netInfoUnsubscribe();
    appStateSubscription.remove();
  };
}
