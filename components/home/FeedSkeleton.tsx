import { View } from 'react-native';

function SkeletonLine({
  width,
  height = 12,
  className = '',
}: {
  width: number;
  height?: number;
  className?: string;
}) {
  return <View className={`rounded bg-slate-200 ${className}`} style={{ width, height }} />;
}

function SkeletonAvatar({ size = 40 }: { size?: number }) {
  return <View className="rounded-full bg-slate-200" style={{ width: size, height: size }} />;
}

function SkeletonCard() {
  return (
    <View className="border-b border-slate-100 bg-white px-4 py-4">
      <View className="flex-row gap-3">
        <SkeletonAvatar size={44} />
        <View className="flex-1">
          <View className="flex-row items-center">
            <SkeletonLine width={120} height={14} />
          </View>
          <View className="mt-2 flex-row gap-1.5">
            <SkeletonLine width={60} height={18} className="rounded" />
            <SkeletonLine width={80} height={18} className="rounded" />
          </View>
          <SkeletonLine width={200} height={16} className="mt-3" />
          <SkeletonLine width={280} height={14} className="mt-2" />
          <SkeletonLine width={180} height={14} className="mt-1" />
          <View className="mt-3 overflow-hidden rounded-xl">
            <View className="h-48 bg-slate-200" />
          </View>
          <View className="mt-4 flex-row items-center gap-6">
            <SkeletonLine width={36} height={36} className="rounded-full" />
            <SkeletonLine width={36} height={36} className="rounded-full" />
            <SkeletonLine width={36} height={36} className="rounded-full" />
            <SkeletonLine width={36} height={36} className="rounded-full" />
          </View>
        </View>
      </View>
    </View>
  );
}

export function FeedSkeleton() {
  return (
    <>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </>
  );
}

export function ComposerSkeleton() {
  return (
    <View className="border-b border-slate-100 bg-white p-4">
      <View className="mb-3 flex-row items-center">
        <View className="h-7 w-7 rounded-full bg-slate-200" />
        <SkeletonLine width={120} height={16} className="ml-2" />
        <View className="flex-1" />
        <SkeletonLine width={40} height={20} className="rounded" />
      </View>
      <View className="flex-row gap-3">
        <SkeletonAvatar size={40} />
        <View className="flex-1">
          <View className="min-h-[72px] rounded-xl bg-slate-200" />
          <View className="mt-3 flex-row items-center justify-between">
            <View className="flex-row gap-1">
              <SkeletonLine width={36} height={36} className="rounded-full" />
              <SkeletonLine width={36} height={36} className="rounded-full" />
              <SkeletonLine width={36} height={36} className="rounded-full" />
            </View>
            <SkeletonLine width={80} height={36} className="rounded-full" />
          </View>
        </View>
      </View>
    </View>
  );
}
