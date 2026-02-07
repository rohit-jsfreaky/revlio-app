import { View, ScrollView, Image } from 'react-native';
import { Appbar, Card, Text, Button, Avatar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useAuthSession } from '@/hooks/useAuthSession';

export default function ProfileScreen() {
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { session } = useAuthSession();
  const user = session?.user;

  return (
    <View className="flex-1 bg-slate-50">
      <Appbar.Header elevated>
        <Appbar.Action icon="menu" onPress={() => navigation.openDrawer()} />
        <Appbar.Content title="Profile" />
      </Appbar.Header>

      <ScrollView className="flex-1">
        {/* Profile Header */}
        <View className="items-center border-b border-slate-100 bg-white p-6">
          <Avatar.Text
            size={80}
            label={user?.name?.charAt(0)?.toUpperCase() || 'U'}
            className="mb-4 bg-blue-600"
            labelStyle={{ color: '#ffffff', fontSize: 32, fontWeight: '600' }}
          />
          <Text variant="headlineSmall" className="font-bold text-slate-900">
            {user?.name || 'User'}
          </Text>
          <Text variant="bodyMedium" className="text-slate-500">
            @{user?.email?.split('@')[0] || 'user'}
          </Text>
          {user?.position && (
            <Text variant="bodyMedium" className="mt-1 text-slate-600">
              {user.position}
            </Text>
          )}

          <View className="mt-4 flex-row gap-3">
            <Button mode="outlined" onPress={() => {}}>
              Edit Profile
            </Button>
            <Button mode="contained" onPress={() => {}}>
              Share Profile
            </Button>
          </View>
        </View>

        {/* Stats */}
        <View className="p-4">
          <Card>
            <Card.Content className="flex-row justify-around">
              <View className="items-center">
                <Text variant="titleLarge" className="font-bold">
                  0
                </Text>
                <Text variant="bodySmall" className="text-slate-500">
                  Projects
                </Text>
              </View>
              <View className="items-center">
                <Text variant="titleLarge" className="font-bold">
                  0
                </Text>
                <Text variant="bodySmall" className="text-slate-500">
                  Reviews
                </Text>
              </View>
              <View className="items-center">
                <Text variant="titleLarge" className="font-bold">
                  0
                </Text>
                <Text variant="bodySmall" className="text-slate-500">
                  Credits
                </Text>
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}
