import { View, ScrollView } from 'react-native';
import { Appbar, Card, Text, Button } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

export default function NotificationsScreen() {
  const navigation = useNavigation<DrawerNavigationProp<any>>();

  return (
    <View className="flex-1 bg-slate-50">
      <Appbar.Header elevated>
        <Appbar.Action icon="menu" onPress={() => navigation.openDrawer()} />
        <Appbar.Content title="Notifications" />
      </Appbar.Header>

      <ScrollView className="flex-1 p-4">
        <Card>
          <Card.Content className="items-center py-12">
            <Text variant="titleLarge" className="mb-2">
              Notifications
            </Text>
            <Text variant="bodyMedium" className="text-center text-slate-500">
              Stay updated with your project activity.
            </Text>
            <Button mode="contained" className="mt-4" onPress={() => {}}>
              Mark all as read
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
}
