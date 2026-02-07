import { View, ScrollView } from 'react-native';
import { Appbar, Card, Text, Button, Avatar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { Coins } from 'lucide-react-native';

export default function CreditsScreen() {
  const navigation = useNavigation<DrawerNavigationProp<any>>();

  return (
    <View className="flex-1 bg-slate-50">
      <Appbar.Header elevated>
        <Appbar.Action icon="menu" onPress={() => navigation.openDrawer()} />
        <Appbar.Content title="Credits" />
      </Appbar.Header>

      <ScrollView className="flex-1 p-4">
        {/* Credits Card */}
        <Card className="mb-4 bg-amber-50">
          <Card.Content className="p-6">
            <View className="mb-4 flex-row items-center justify-between">
              <Text variant="titleLarge" className="font-bold text-amber-900">
                Your Credits
              </Text>
              <Coins size={28} color="#d97706" />
            </View>
            <Text variant="displaySmall" className="font-bold text-amber-900">
              0
            </Text>
            <Text variant="bodyMedium" className="mt-1 text-amber-700">
              Review projects to earn credits
            </Text>
            <Button
              mode="outlined"
              className="mt-4 border-amber-600"
              textColor="#d97706"
              onPress={() => {}}>
              Start Reviewing
            </Button>
          </Card.Content>
        </Card>

        <Card>
          <Card.Content>
            <Text variant="titleMedium" className="mb-2">
              How credits work
            </Text>
            <Text variant="bodyMedium" className="text-slate-500">
              Complete reviews on other projects to earn credits. Use credits to submit your own
              projects for feedback.
            </Text>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
}
