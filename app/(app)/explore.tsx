import { View, ScrollView, RefreshControl } from 'react-native';
import { Appbar, Button, Card, Text, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

import { AppHeader } from '@/components/layout/AppHeader';

export default function ExploreScreen() {
  const navigation = useNavigation<DrawerNavigationProp<any>>();

  return (
    <View className="flex-1 bg-slate-50">
      <Appbar.Header elevated>
        <Appbar.Action icon="menu" onPress={() => navigation.openDrawer()} />
        <Appbar.Content title="Explore" />
      </Appbar.Header>

      <ScrollView className="flex-1 p-4">
        <Card>
          <Card.Content className="items-center py-12">
            <Text variant="titleLarge" className="mb-2">
              Explore
            </Text>
            <Text variant="bodyMedium" className="text-center text-slate-500">
              Discover amazing projects from the community.
            </Text>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
}
