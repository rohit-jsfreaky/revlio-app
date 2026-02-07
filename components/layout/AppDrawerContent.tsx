import { DrawerContentComponentProps, DrawerContentScrollView } from '@react-navigation/drawer';
import { Image, Text, View, TouchableOpacity } from 'react-native';
import { Drawer, Divider, Avatar, Badge } from 'react-native-paper';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Home,
  Search,
  ClipboardList,
  FileText,
  Bell,
  Coins,
  User,
  FolderPlus,
  Settings,
  LogOut,
  MoreHorizontal,
  TrendingUp,
  Hash,
} from 'lucide-react-native';

import { useSignOut } from '@/hooks/useSignOut';
import { useAuthSession } from '@/hooks/useAuthSession';

const logo = require('../../assets/revlio_logo.png');

type NavItem = {
  label: string;
  route: string;
  icon: React.ElementType;
  badge?: string;
};

const navItems: NavItem[] = [
  { label: 'Home', route: '/(app)', icon: Home },
  { label: 'Explore', route: '/(app)/explore', icon: Hash },
  { label: 'Reviews', route: '/(app)/reviews', icon: ClipboardList, badge: '3' },
  { label: 'My Projects', route: '/(app)/projects', icon: FileText },
  { label: 'Notifications', route: '/(app)/notifications', icon: Bell, badge: '2' },
  { label: 'Credits', route: '/(app)/credits', icon: Coins },
  { label: 'Profile', route: '/(app)/profile', icon: User },
];

export function AppDrawerContent(props: DrawerContentComponentProps) {
  const { signOut, isSigningOut } = useSignOut();
  const { session } = useAuthSession();
  const user = session?.user;
  const [activeRoute, setActiveRoute] = useState('/(app)');

  const handleNavigation = (route: string) => {
    setActiveRoute(route);
    props.navigation.closeDrawer();
    router.push(route as never);
  };

  const isActive = (route: string) => {
    const routeName = route.replace('/(app)', '').replace('/', '') || 'index';
    const currentName = activeRoute.replace('/(app)', '').replace('/', '') || 'index';
    return routeName === currentName;
  };

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{ flex: 1, backgroundColor: '#ffffff' }}
      showsVerticalScrollIndicator={false}>
      {/* Header with Logo */}
      <View className="border-b border-slate-100 px-4 py-4">
        <TouchableOpacity
          onPress={() => handleNavigation('/(app)')}
          className="flex-row items-center">
          <Image source={logo} className="h-9 w-9 rounded-xl" />
          <View className="ml-3">
            <Text className="text-xl font-bold text-slate-900">Revlio</Text>
            <Text className="mt-0.5 text-xs text-slate-500">Build feedback from real makers</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Navigation Items */}
      <View className="px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.route);

          return (
            <TouchableOpacity
              key={item.route}
              onPress={() => handleNavigation(item.route)}
              className={`mx-1 mb-1 flex-row items-center rounded-xl px-3 py-3.5 ${
                active ? 'bg-blue-50' : 'hover:bg-slate-50'
              }`}>
              <Icon
                size={22}
                color={active ? '#2563eb' : '#475569'}
                strokeWidth={active ? 2.5 : 2}
              />
              <Text
                className={`ml-3 flex-1 text-[15px] font-medium ${
                  active ? 'text-blue-700' : 'text-slate-700'
                }`}>
                {item.label}
              </Text>
              {item.badge && (
                <View className="rounded-full bg-blue-600 px-2 py-0.5">
                  <Text className="text-xs font-semibold text-white">{item.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Submit Project Button */}
      <View className="mt-2 px-4">
        <TouchableOpacity
          onPress={() => handleNavigation('/(app)/submit')}
          className="flex-row items-center justify-center rounded-2xl bg-blue-600 px-4 py-3.5 shadow-sm">
          <FolderPlus size={20} color="#ffffff" strokeWidth={2.5} />
          <Text className="ml-2 text-[15px] font-semibold text-white">Submit Project</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-1" />

      {/* User Profile Section */}
      <View className="border-t border-slate-100 px-4 py-4">
        <TouchableOpacity
          onPress={() => handleNavigation('/(app)/profile')}
          className="flex-row items-center rounded-2xl border border-slate-200 p-3 active:bg-slate-50">
          <Avatar.Text
            size={44}
            label={
              user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'
            }
            className="bg-blue-100"
            labelStyle={{ color: '#1d4ed8', fontWeight: '600' }}
          />
          <View className="ml-3 flex-1">
            <Text className="text-sm font-semibold text-slate-900" numberOfLines={1}>
              {user?.name || 'User'}
            </Text>
            <Text className="text-xs text-slate-500" numberOfLines={1}>
              @{user?.email?.split('@')[0] || 'user'}
            </Text>
          </View>
          <MoreHorizontal size={20} color="#64748b" />
        </TouchableOpacity>

        {/* Logout Button */}
        <TouchableOpacity
          onPress={signOut}
          disabled={isSigningOut}
          className="mt-2 flex-row items-center rounded-xl px-3 py-3">
          <LogOut size={20} color="#dc2626" />
          <Text className="ml-3 font-medium text-red-600">
            {isSigningOut ? 'Signing out...' : 'Log out'}
          </Text>
        </TouchableOpacity>
      </View>
    </DrawerContentScrollView>
  );
}
