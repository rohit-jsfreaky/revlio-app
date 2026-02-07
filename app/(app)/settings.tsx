import { View } from 'react-native';
import { Text, Card, Button } from 'react-native-paper';

import { AppHeader } from '@/components/layout/AppHeader';

export default function SettingsScreen() {
  return (
    <View style={{ flex: 1 }}>
      <AppHeader title="Settings" />
      <View style={{ padding: 20 }}>
        <Card>
          <Card.Content>
            <Text variant="titleMedium">Settings</Text>
            <Text variant="bodySmall" style={{ color: '#64748b', marginTop: 6 }}>
              Theme, notifications, and account settings will live here.
            </Text>
            <Button mode="outlined" style={{ marginTop: 12 }} onPress={() => {}}>
              Manage profile
            </Button>
          </Card.Content>
        </Card>
      </View>
    </View>
  );
}
