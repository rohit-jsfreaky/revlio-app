import { Appbar } from 'react-native-paper';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';

export type AppHeaderProps = {
  title: string;
  showMenu?: boolean;
};

type RootParamList = {
  '(app)': undefined;
};

export function AppHeader({ title, showMenu = true }: AppHeaderProps) {
  const navigation = useNavigation<DrawerNavigationProp<RootParamList>>();

  return (
    <Appbar.Header elevated>
      {showMenu ? <Appbar.Action icon="menu" onPress={() => navigation.openDrawer()} /> : null}
      <Appbar.Content title={title} />
    </Appbar.Header>
  );
}
