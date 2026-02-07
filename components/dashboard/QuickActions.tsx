import { Card, Text, Button } from 'react-native-paper';
import { View } from 'react-native';

export type QuickAction = {
  title: string;
  description: string;
  actionLabel: string;
  onPress: () => void;
};

export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <Card>
      <Card.Content>
        <Text variant="titleMedium">Quick actions</Text>
        <View style={{ marginTop: 12, gap: 12 }}>
          {actions.map((action) => (
            <View
              key={action.title}
              style={{ padding: 12, borderRadius: 12, backgroundColor: '#f1f5f9' }}>
              <Text variant="titleSmall">{action.title}</Text>
              <Text variant="bodySmall" style={{ color: '#64748b', marginTop: 4 }}>
                {action.description}
              </Text>
              <Button mode="text" onPress={action.onPress} compact style={{ marginTop: 4 }}>
                {action.actionLabel}
              </Button>
            </View>
          ))}
        </View>
      </Card.Content>
    </Card>
  );
}
