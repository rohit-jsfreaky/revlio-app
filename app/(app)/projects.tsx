import { View } from 'react-native';
import { Text, Card, Button } from 'react-native-paper';

import { AppHeader } from '@/components/layout/AppHeader';

export default function ProjectsScreen() {
  return (
    <View style={{ flex: 1 }}>
      <AppHeader title="Projects" />
      <View style={{ padding: 20 }}>
        <Card>
          <Card.Content>
            <Text variant="titleMedium">Projects</Text>
            <Text variant="bodySmall" style={{ color: '#64748b', marginTop: 6 }}>
              This is a placeholder. We will bring over the full project list next.
            </Text>
            <Button mode="contained" style={{ marginTop: 12 }} onPress={() => {}}>
              New project
            </Button>
          </Card.Content>
        </Card>
      </View>
    </View>
  );
}
