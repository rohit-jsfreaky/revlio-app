import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Zap, Users, TrendingUp, Activity } from 'lucide-react-native';
import { Badge } from 'react-native-paper';

interface FeedTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  projectCount: number;
  isLoading: boolean;
}

const tabs = [
  { id: 'pulse', label: 'Pulse', icon: Zap, description: 'Latest builds' },
  { id: 'circle', label: 'Circle', icon: Users, description: 'Following' },
  { id: 'momentum', label: 'Momentum', icon: TrendingUp, description: 'Trending' },
];

export function FeedTabs({ activeTab, onTabChange, projectCount, isLoading }: FeedTabsProps) {
  return (
    <View className="border-b border-slate-100 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3">
        <View>
          <Text className="text-lg font-bold text-slate-900">Build Stream</Text>
          <Text className="mt-0.5 text-xs text-slate-500">Real-time updates from builders</Text>
        </View>
        <View className="flex-row items-center gap-2">
          {isLoading ? (
            <View className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
          ) : (
            <Activity size={16} color="#22c55e" />
          )}
          <Text className="text-xs text-slate-500">Live feed</Text>
          {projectCount > 0 && !isLoading && (
            <View className="rounded bg-green-100 px-1.5 py-0.5">
              <Text className="text-[10px] font-semibold text-green-700">{projectCount}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Tab Buttons */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 12 }}>
        <View className="flex-row items-center rounded-full bg-slate-100 p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => onTabChange(tab.id)}
                className={`flex-row items-center rounded-full px-4 py-2 ${
                  isActive ? 'bg-white' : ''
                }`}>
                <Icon
                  size={14}
                  color={isActive ? '#0f172a' : '#64748b'}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <Text
                  className={`ml-1.5 text-xs font-medium ${
                    isActive ? 'text-slate-900' : 'text-slate-500'
                  }`}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
