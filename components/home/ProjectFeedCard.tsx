import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, Linking } from 'react-native';
import {
  ExternalLink,
  MessageCircle,
  Heart,
  Share2,
  ClipboardList,
  Github,
  Check,
} from 'lucide-react-native';
import { Avatar } from 'react-native-paper';
import { formatTimeAgo, categoryLabels, type Project } from '@/hooks/useHome';

interface ProjectFeedCardProps {
  project: Project;
  currentUserId?: string;
  onLike: (projectId: string) => void;
  onOpenComments: (project: Project) => void;
  followingIds: Set<string>;
  onFollow: (userId: string) => void;
}

export function ProjectFeedCard({
  project,
  currentUserId,
  onLike,
  onOpenComments,
  followingIds,
  onFollow,
}: ProjectFeedCardProps) {
  const [isLiked, setIsLiked] = useState(project.isLiked);
  const [likeCount, setLikeCount] = useState(project.likeCount);
  const [copied, setCopied] = useState(false);
  const [isFollowing, setIsFollowing] = useState(followingIds.has(project.owner.id));
  const [isFollowLoading, setIsFollowLoading] = useState(false);

  const isOwnProject = currentUserId === project.owner.id;

  useEffect(() => {
    setIsFollowing(followingIds.has(project.owner.id));
  }, [followingIds, project.owner.id]);

  const handleLike = () => {
    if (!currentUserId) return;

    const prevLiked = isLiked;
    const prevCount = likeCount;

    // Optimistic update
    setIsLiked(!prevLiked);
    setLikeCount(prevCount + (prevLiked ? -1 : 1));

    // Call parent handler
    onLike(project.id);
  };

  const handleShare = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFollow = () => {
    if (!currentUserId || isOwnProject || isFollowLoading) return;

    if (isFollowing) {
      Alert.alert('Unfollow user?', 'You will stop seeing their projects in your Circle feed.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unfollow',
          style: 'destructive',
          onPress: async () => {
            setIsFollowLoading(true);
            setIsFollowing(false);
            try {
              await onFollow(project.owner.id);
            } catch {
              setIsFollowing(true);
            } finally {
              setIsFollowLoading(false);
            }
          },
        },
      ]);
    } else {
      setIsFollowLoading(true);
      setIsFollowing(true);
      onFollow(project.owner.id);
      setTimeout(() => setIsFollowLoading(false), 500);
    }
  };

  const openUrl = async (url: string | null) => {
    if (!url) return;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Cannot open this URL');
    }
  };

  return (
    <View className="border-b border-slate-100 bg-white px-4 py-4">
      <View className="flex-row gap-3">
        {/* Avatar with image support */}
        <View>
          {project.owner.avatarUrl ? (
            <Avatar.Image size={44} source={{ uri: project.owner.avatarUrl }} />
          ) : (
            <Avatar.Text
              size={44}
              label={project.owner.name?.charAt(0) || 'U'}
              className="bg-blue-600"
              labelStyle={{ color: '#ffffff', fontWeight: '600' }}
            />
          )}
        </View>

        <View className="flex-1">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <View className="flex-row flex-wrap items-center gap-1">
                <Text className="text-sm font-semibold text-slate-900">
                  {project.owner.name || 'Anonymous'}
                </Text>
                {project.owner.position && (
                  <Text className="text-xs text-slate-500">• {project.owner.position}</Text>
                )}
                <Text className="text-slate-400">·</Text>
                <Text className="text-xs text-slate-500">{formatTimeAgo(project.createdAt)}</Text>
              </View>

              {/* Badges */}
              <View className="mt-1.5 flex-row flex-wrap items-center gap-1.5">
                <View className="rounded bg-blue-50 px-2 py-0.5">
                  <Text className="text-[10px] font-medium text-blue-700">
                    {categoryLabels[project.category] || project.category}
                  </Text>
                </View>
                {project.status === 'pending_review' && (
                  <View className="rounded bg-amber-50 px-2 py-0.5">
                    <Text className="text-[10px] font-medium text-amber-700">Needs Review</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Follow Button - Always show if not own project and logged in */}
            {currentUserId && !isOwnProject && (
              <TouchableOpacity
                onPress={handleFollow}
                disabled={isFollowLoading}
                className={`rounded-full border px-3 py-1.5 ${
                  isFollowing ? 'border-slate-300 bg-white' : 'border-blue-600 bg-blue-600'
                }`}>
                {isFollowLoading ? (
                  <View className="h-3 w-3 rounded-full border-2 border-slate-300 border-t-blue-600" />
                ) : (
                  <Text
                    className={`text-xs font-medium ${isFollowing ? 'text-slate-700' : 'text-white'}`}>
                    {isFollowing ? 'Following' : 'Follow'}
                  </Text>
                )}
              </TouchableOpacity>
            )}
          </View>

          {/* Title & Description */}
          <Text className="mt-2 text-base font-semibold text-slate-900">{project.title}</Text>
          <Text className="mt-1 text-sm leading-relaxed text-slate-700" numberOfLines={3}>
            {project.description}
          </Text>

          {/* Screenshot */}
          {project.screenshotUrl && (
            <View className="mt-3 overflow-hidden rounded-xl border border-slate-200">
              <Image
                source={{ uri: project.screenshotUrl }}
                className="h-48 w-full"
                resizeMode="cover"
              />
            </View>
          )}

          {/* Live URL Preview - NOW CLICKABLE */}
          {project.liveUrl && (
            <TouchableOpacity
              onPress={() => openUrl(project.liveUrl)}
              className="mt-3 flex-row items-center overflow-hidden rounded-xl border border-slate-200 p-3 active:bg-slate-50">
              <ExternalLink size={16} color="#64748b" />
              <Text className="ml-2 flex-1 text-sm text-blue-600" numberOfLines={1}>
                {(() => {
                  try {
                    return new URL(project.liveUrl).hostname;
                  } catch {
                    return project.liveUrl;
                  }
                })()}
              </Text>
            </TouchableOpacity>
          )}

          {/* GitHub Link - NOW CLICKABLE */}
          {project.githubUrl && (
            <TouchableOpacity
              onPress={() => openUrl(project.githubUrl)}
              className="mt-2 flex-row items-center active:opacity-70">
              <Github size={16} color="#64748b" />
              <Text className="ml-2 text-sm text-slate-500">View source</Text>
            </TouchableOpacity>
          )}

          {/* Tech Stack */}
          {project.techStack && project.techStack.length > 0 && (
            <View className="mt-3 flex-row flex-wrap gap-1">
              {project.techStack.slice(0, 5).map((tech) => (
                <View key={tech} className="rounded-full border border-slate-200 px-2 py-0.5">
                  <Text className="text-[10px] text-slate-600">{tech}</Text>
                </View>
              ))}
              {project.techStack.length > 5 && (
                <View className="rounded-full border border-slate-200 px-2 py-0.5">
                  <Text className="text-[10px] text-slate-600">
                    +{project.techStack.length - 5}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Actions */}
          <View className="mt-4 max-w-md flex-row items-center justify-between">
            {/* Comments */}
            <TouchableOpacity
              onPress={() => onOpenComments(project)}
              className="flex-row items-center gap-1.5 active:opacity-70">
              <View className="h-9 w-9 items-center justify-center rounded-full">
                <MessageCircle size={20} color="#64748b" />
              </View>
              {project.commentCount > 0 && (
                <Text className="text-xs text-slate-600">{project.commentCount}</Text>
              )}
            </TouchableOpacity>

            {/* Likes - FIXED STYLING */}
            <TouchableOpacity
              onPress={handleLike}
              disabled={!currentUserId}
              className="flex-row items-center gap-1.5"
              activeOpacity={0.7}>
              <View
                style={{
                  backgroundColor: isLiked ? 'rgb(255 241 242)' : 'transparent',
                }}
                className="h-9 w-9 items-center justify-center rounded-full">
                <Heart
                  size={20}
                  color={isLiked ? '#e11d48' : '#64748b'}
                  fill={isLiked ? '#e11d48' : 'transparent'}
                />
              </View>
              {likeCount > 0 && (
                <Text className={`text-xs ${isLiked ? 'text-rose-600' : 'text-slate-600'}`}>
                  {likeCount}
                </Text>
              )}
            </TouchableOpacity>

            {/* Share */}
            <TouchableOpacity
              onPress={handleShare}
              className="flex-row items-center gap-1.5 active:opacity-70">
              <View className="h-9 w-9 items-center justify-center rounded-full">
                {copied ? (
                  <Check size={20} color="#22c55e" />
                ) : (
                  <Share2 size={20} color="#64748b" />
                )}
              </View>
            </TouchableOpacity>

            {/* Reviews */}
            <TouchableOpacity className="flex-row items-center gap-1.5 active:opacity-70">
              <View className="h-9 w-9 items-center justify-center rounded-full">
                <ClipboardList size={20} color="#64748b" />
              </View>
              {project.reviewsReceived > 0 && (
                <Text className="text-xs text-slate-600">{project.reviewsReceived}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}
