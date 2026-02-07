import { View } from 'react-native';
import { Text, Card, Button } from 'react-native-paper';

import { AppHeader } from '@/components/layout/AppHeader';

export default function ReviewsScreen() {
  return (
    <View style={{ flex: 1 }}>
      <AppHeader title="Reviews" />
      <View style={{ padding: 20 }}>
        <Card>
          <Card.Content>
            <Text variant="titleMedium">Reviews</Text>
            <Text variant="bodySmall" style={{ color: '#64748b', marginTop: 6 }}>
              Your assigned and completed reviews will show up here.
            </Text>
            <Button mode="outlined" style={{ marginTop: 12 }} onPress={() => {}}>
              Find reviews
            </Button>
          </Card.Content>
        </Card>
      </View>
    </View>
  );
}
