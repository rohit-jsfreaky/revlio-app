import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  X,
  Send,
  Heart,
  MessageCircle,
  Pin,
  MoreVertical,
  Reply,
} from 'lucide-react-native';
import { Avatar, Menu } from 'react-native-paper';

import { apiFetch } from '@/lib/api';

// Types matching web app exactly
interface CommentUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
}

interface Comment {
  id: string;
  projectId: string;
  userId: string;
  content: string;
  parentId: string | null;
  isPinned: boolean;
  likeCount: number;
  isLiked: boolean;
  isPending?: boolean;
  createdAt: string;
  updatedAt: string;
  user: CommentUser;
  replies?: Comment[];
}

interface CommentModalProps {
  projectId: string | null;
  projectTitle: string;
  projectOwnerId: string;
  currentUserId?: string;
  isVisible: boolean;
  onClose: () => void;
  onCommentCountChange?: (count: number) => void;
}

// Time formatting matching web app
function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

// Count all comments including replies
function countAllComments(comments: Comment[]): number {
  let count = comments.length;
  comments.forEach((c) => {
    if (c.replies) count += countAllComments(c.replies);
  });
  return count;
}

// Replace comment by ID (for optimistic updates)
function replaceCommentById(comments: Comment[], id: string, replacement: Comment): Comment[] {
  return comments.map((c) => {
    if (c.id === id) return replacement;
    if (c.replies) {
      return { ...c, replies: replaceCommentById(c.replies, id, replacement) };
    }
    return c;
  });
}

// Remove comment by ID
function removeComment(comments: Comment[], id: string): Comment[] {
  return comments.filter((c) => {
    if (c.id === id) return false;
    if (c.replies) {
      c.replies = removeComment(c.replies, id);
    }
    return true;
  });
}

// Add reply to parent comment
function addReplyToComments(comments: Comment[], parentId: string, reply: Comment): Comment[] {
  return comments.map((c) => {
    if (c.id === parentId) {
      return { ...c, replies: [reply, ...(c.replies || [])] };
    }
    if (c.replies) {
      return { ...c, replies: addReplyToComments(c.replies, parentId, reply) };
    }
    return c;
  });
}

// Update comment by ID
function updateCommentById(
  comments: Comment[],
  id: string,
  updater: (c: Comment) => Comment
): Comment[] {
  return comments.map((c) => {
    if (c.id === id) return updater(c);
    if (c.replies) {
      return { ...c, replies: updateCommentById(c.replies, id, updater) };
    }
    return c;
  });
}

// Toggle like in comments (optimistic)
function toggleLikeInComments(comments: Comment[], id: string): Comment[] {
  return updateCommentById(comments, id, (c) => ({
    ...c,
    isLiked: !c.isLiked,
    likeCount: c.isLiked ? c.likeCount - 1 : c.likeCount + 1,
  }));
}

// Toggle pinned status
function toggleSinglePinnedComment(comments: Comment[], id: string): Comment[] {
  return comments.map((c) => {
    if (c.id === id) return { ...c, isPinned: !c.isPinned };
    if (c.isPinned) return { ...c, isPinned: false };
    if (c.replies) {
      return { ...c, replies: toggleSinglePinnedComment(c.replies, id) };
    }
    return c;
  });
}

function setSinglePinnedComment(comments: Comment[], id: string): Comment[] {
  return comments.map((c) => {
    if (c.id === id) return { ...c, isPinned: true };
    if (c.isPinned) return { ...c, isPinned: false };
    if (c.replies) {
      return { ...c, replies: setSinglePinnedComment(c.replies, id) };
    }
    return c;
  });
}

function clearPinnedComment(comments: Comment[], id: string): Comment[] {
  return updateCommentById(comments, id, (c) => ({ ...c, isPinned: false }));
}

// Individual Comment Item Component
function CommentItem({
  comment,
  projectOwnerId,
  currentUserId,
  onReply,
  onDelete,
  onPin,
  onLike,
  hasPinnedComment,
  depth = 0,
}: {
  comment: Comment;
  projectOwnerId: string;
  currentUserId?: string;
  onReply: (parentId: string, userName: string) => void;
  onDelete: (commentId: string) => void;
  onPin: (commentId: string) => void;
  onLike: (commentId: string) => void;
  hasPinnedComment: boolean;
  depth?: number;
}) {
  const isOwner = currentUserId === projectOwnerId;
  const isAuthor = currentUserId === comment.userId;
  const canDelete = isAuthor || isOwner;
  const canPin = isOwner && (comment.isPinned || !hasPinnedComment);
  const [isLiked, setIsLiked] = useState(comment.isLiked);
  const [likeCount, setLikeCount] = useState(comment.likeCount);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    setIsLiked(comment.isLiked);
    setLikeCount(comment.likeCount);
  }, [comment.isLiked, comment.likeCount]);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    onLike(comment.id);
  };

  return (
    <View className={`${depth > 0 ? 'ml-8' : ''} border-b border-slate-100 py-3`}>
      <View className="flex-row gap-2">
        {/* Avatar */}
        {comment.user.avatarUrl ? (
          <Avatar.Image size={36} source={{ uri: comment.user.avatarUrl }} />
        ) : (
          <Avatar.Text
            size={36}
            label={comment.user.name?.charAt(0)?.toUpperCase() || 'U'}
            className="bg-gradient-to-br from-purple-500 to-pink-500"
            labelStyle={{ color: '#ffffff', fontSize: 14 }}
          />
        )}

        <View className="flex-1">
          {/* Header */}
          <View className="flex-row items-start justify-between">
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="text-sm font-semibold text-slate-900">
                {comment.user.name || 'Anonymous'}
              </Text>
              {comment.isPinned && (
                <View className="flex-row items-center rounded bg-blue-100 px-1.5 py-0.5">
                  <Pin size={10} color="#1d4ed8" />
                  <Text className="ml-0.5 text-[10px] text-blue-700">Pinned</Text>
                </View>
              )}
              <Text className="text-xs text-slate-400">{formatTimeAgo(comment.createdAt)}</Text>
            </View>

            {/* Menu for delete/pin */}
            {(canDelete || canPin) && (
              <Menu
                visible={menuVisible}
                onDismiss={() => setMenuVisible(false)}
                anchor={
                  <TouchableOpacity
                    onPress={() => setMenuVisible(true)}
                    disabled={comment.isPending}
                    className="p-1">
                    <MoreVertical size={18} color="#64748b" />
                  </TouchableOpacity>
                }>
                {canPin && (
                  <Menu.Item
                    onPress={() => {
                      onPin(comment.id);
                      setMenuVisible(false);
                    }}
                    title={comment.isPinned ? 'Unpin' : 'Pin'}
                    leadingIcon="pin"
                  />
                )}
                {canDelete && (
                  <Menu.Item
                    onPress={() => {
                      onDelete(comment.id);
                      setMenuVisible(false);
                    }}
                    title="Delete"
                    leadingIcon="delete"
                    titleStyle={{ color: '#dc2626' }}
                  />
                )}
              </Menu>
            )}
          </View>

          {/* Content */}
          <Text className="mt-1 text-sm text-slate-700">{comment.content}</Text>

          {/* Actions */}
          <View className="mt-2 flex-row items-center gap-3">
            <TouchableOpacity
              onPress={handleLike}
              disabled={!currentUserId || comment.isPending}
              className="flex-row items-center gap-1">
              <Heart
                size={16}
                color={isLiked ? '#e11d48' : '#64748b'}
                fill={isLiked ? '#e11d48' : 'transparent'}
              />
              {likeCount > 0 && (
                <Text className={`text-xs ${isLiked ? 'text-rose-600' : 'text-slate-500'}`}>
                  {likeCount}
                </Text>
              )}
            </TouchableOpacity>

            {depth === 0 && (
              <TouchableOpacity
                onPress={() => onReply(comment.id, comment.user.name || 'Anonymous')}
                disabled={!currentUserId || comment.isPending}
                className="flex-row items-center gap-1">
                <Reply size={16} color="#64748b" />
                <Text className="text-xs text-slate-500">Reply</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <View>
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              projectOwnerId={projectOwnerId}
              currentUserId={currentUserId}
              onReply={onReply}
              onDelete={onDelete}
              onPin={onPin}
              onLike={onLike}
              hasPinnedComment={hasPinnedComment}
              depth={depth + 1}
            />
          ))}
        </View>
      )}
    </View>
  );
}

// Skeleton Comment Item
function SkeletonComment() {
  return (
    <View className="flex-row gap-3 border-b border-slate-100 py-3">
      <View className="h-9 w-9 rounded-full bg-slate-200" />
      <View className="flex-1 gap-2">
        <View className="h-4 w-24 rounded bg-slate-200" />
        <View className="h-4 w-full rounded bg-slate-200" />
        <View className="h-4 w-3/4 rounded bg-slate-200" />
      </View>
    </View>
  );
}

export function CommentModal({
  projectId,
  projectTitle,
  projectOwnerId,
  currentUserId,
  isVisible,
  onClose,
  onCommentCountChange,
}: CommentModalProps) {
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);
  const queryClient = useQueryClient();
  const inputRef = useRef<TextInput>(null);
  const onCommentCountChangeRef = useRef(onCommentCountChange);

  // Debounce timers for like mutations
  const likeTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const pendingLikesRef = useRef<Map<string, boolean>>(new Map());

  useEffect(() => {
    onCommentCountChangeRef.current = onCommentCountChange;
  }, [onCommentCountChange]);

  // Fetch comments
  const { data: commentsData, isLoading } = useQuery({
    queryKey: ['comments', projectId],
    queryFn: async () => {
      if (!projectId) return [];
      const res = await apiFetch(`/api/comments?projectId=${projectId}`);
      if (!res.ok) throw new Error('Failed to load comments');
      const data = await res.json();
      const comments = data.comments || [];
      const total = typeof data.count === 'number' ? data.count : countAllComments(comments);
      onCommentCountChangeRef.current?.(total);
      return comments;
    },
    enabled: !!projectId && isVisible,
    staleTime: 10 * 1000,
  });

  const comments: Comment[] = commentsData || [];

  // Add comment mutation with optimistic UI
  const addCommentMutation = useMutation({
    mutationFn: async (data: { projectId: string; content: string; parentId?: string }) => {
      const res = await apiFetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', ...data }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to post comment');
      }
      return res.json();
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['comments', projectId] });
      const previous = queryClient.getQueryData(['comments', projectId]);

      const tempId = `temp-${Date.now()}`;
      const now = new Date().toISOString();
      const tempComment: Comment = {
        id: tempId,
        projectId: variables.projectId,
        userId: currentUserId || '',
        content: variables.content,
        parentId: variables.parentId || null,
        isPinned: false,
        likeCount: 0,
        isLiked: false,
        isPending: true,
        createdAt: now,
        updatedAt: now,
        user: {
          id: currentUserId || '',
          name: 'You',
          avatarUrl: null,
        },
        replies: [],
      };

      queryClient.setQueryData(['comments', projectId], (old: Comment[] = []) => {
        if (variables.parentId) {
          return addReplyToComments(old, variables.parentId, tempComment);
        }
        return [tempComment, ...old];
      });

      return { previous, tempId };
    },
    onError: (err, _variables, context) => {
      queryClient.setQueryData(['comments', projectId], context?.previous);
      Alert.alert('Error', err.message || 'Failed to post comment');
    },
    onSuccess: (data, _variables, context) => {
      queryClient.setQueryData(['comments', projectId], (old: Comment[] = []) =>
        replaceCommentById(old, context?.tempId || '', data.comment)
      );
      queryClient.invalidateQueries({ queryKey: ['comments', projectId] });
    },
  });

  const handleSendComment = () => {
    if (!newComment.trim() || !currentUserId || !projectId) return;

    addCommentMutation.mutate({
      projectId,
      content: newComment.trim(),
      parentId: replyTo?.id,
    });

    setNewComment('');
    setReplyTo(null);
  };

  // Delete comment mutation
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const res = await apiFetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', commentId }),
      });
      if (!res.ok) throw new Error('Failed to delete');
      return res.json();
    },
    onMutate: async (commentId) => {
      await queryClient.cancelQueries({ queryKey: ['comments', projectId] });
      const previous = queryClient.getQueryData(['comments', projectId]);
      queryClient.setQueryData(['comments', projectId], (old: Comment[] = []) =>
        removeComment(old, commentId)
      );
      return { previous };
    },
    onError: (_err, _commentId, context) => {
      queryClient.setQueryData(['comments', projectId], context?.previous);
      Alert.alert('Error', 'Failed to delete comment');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', projectId] });
    },
  });

  const handleDeleteComment = (commentId: string) => {
    Alert.alert('Delete Comment', 'Are you sure you want to delete this comment?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteCommentMutation.mutate(commentId),
      },
    ]);
  };

  // Pin comment mutation
  const pinCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const res = await apiFetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'pin', commentId }),
      });
      if (!res.ok) throw new Error('Failed to pin');
      return res.json();
    },
    onMutate: async (commentId) => {
      await queryClient.cancelQueries({ queryKey: ['comments', projectId] });
      const previous = queryClient.getQueryData(['comments', projectId]);
      queryClient.setQueryData(['comments', projectId], (old: Comment[] = []) =>
        toggleSinglePinnedComment(old, commentId)
      );
      return { previous };
    },
    onError: (_err, _commentId, context) => {
      queryClient.setQueryData(['comments', projectId], context?.previous);
      Alert.alert('Error', 'Failed to pin comment');
    },
    onSuccess: (data, commentId) => {
      queryClient.setQueryData(['comments', projectId], (old: Comment[] = []) =>
        data.isPinned ? setSinglePinnedComment(old, commentId) : clearPinnedComment(old, commentId)
      );
    },
  });

  const handlePinComment = (commentId: string) => {
    pinCommentMutation.mutate(commentId);
  };

  // Like comment mutation with debouncing
  const likeCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const res = await apiFetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'like', commentId }),
      });
      if (!res.ok) throw new Error('Failed to like');
      return res.json();
    },
    onSuccess: (data, commentId) => {
      queryClient.setQueryData(['comments', projectId], (old: Comment[] = []) =>
        updateCommentById(old, commentId, (c) => ({
          ...c,
          isLiked: data.liked,
          likeCount: data.likeCount,
        }))
      );
      pendingLikesRef.current.delete(commentId);
    },
    onError: (_err, commentId) => {
      queryClient.setQueryData(['comments', projectId], (old: Comment[] = []) =>
        toggleLikeInComments(old, commentId)
      );
      pendingLikesRef.current.delete(commentId);
    },
  });

  const handleLikeComment = (commentId: string) => {
    if (!currentUserId) return;

    const existingTimer = likeTimersRef.current.get(commentId);
    if (existingTimer) clearTimeout(existingTimer);

    queryClient.setQueryData(['comments', projectId], (old: Comment[] = []) =>
      toggleLikeInComments(old, commentId)
    );

    const timer = setTimeout(() => {
      if (!pendingLikesRef.current.get(commentId)) {
        pendingLikesRef.current.set(commentId, true);
        likeCommentMutation.mutate(commentId);
      }
      likeTimersRef.current.delete(commentId);
    }, 300);

    likeTimersRef.current.set(commentId, timer);
  };

  const handleReply = (parentId: string, userName: string) => {
    setReplyTo({ id: parentId, name: userName });
  };

  // Focus input when replying
  useEffect(() => {
    if (replyTo && inputRef.current) {
      inputRef.current.focus();
    }
  }, [replyTo]);

  // Cleanup timers on close
  useEffect(() => {
    if (!isVisible) {
      likeTimersRef.current.forEach((timer) => clearTimeout(timer));
      likeTimersRef.current.clear();
    }
  }, [isVisible]);

  const hasPinned = comments.some(
    (c: Comment) => c.isPinned || c.replies?.some((r: Comment) => r.isPinned)
  );

  if (!projectId) return null;

  return (
    <Modal animationType="slide" transparent={true} visible={isVisible} onRequestClose={onClose}>
      <View className="flex-1 bg-black/50">
        <View className="mt-20 flex-1 rounded-t-3xl bg-white">
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-slate-100 px-4 py-3">
            <View className="flex-1">
              <Text className="text-lg font-bold text-slate-900">Comments</Text>
              <Text className="truncate text-sm text-slate-500" numberOfLines={1}>
                {projectTitle}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} className="p-2">
              <X size={24} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Comments List */}
          <View className="flex-1 px-4">
            {isLoading ? (
              <View className="gap-4">
                <SkeletonComment />
                <SkeletonComment />
                <SkeletonComment />
              </View>
            ) : comments.length === 0 ? (
              <View className="flex-1 items-center justify-center py-12">
                <View className="mb-4 rounded-full bg-slate-100 p-3">
                  <MessageCircle size={24} color="#64748b" />
                </View>
                <Text className="text-center text-slate-500">
                  No comments yet. Be the first to comment!
                </Text>
              </View>
            ) : (
              <FlatList
                data={comments}
                renderItem={({ item }) => (
                  <CommentItem
                    comment={item}
                    projectOwnerId={projectOwnerId}
                    currentUserId={currentUserId}
                    onReply={handleReply}
                    onDelete={handleDeleteComment}
                    onPin={handlePinComment}
                    onLike={handleLikeComment}
                    hasPinnedComment={hasPinned}
                  />
                )}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 100 }}
                removeClippedSubviews={true}
                maxToRenderPerBatch={10}
                initialNumToRender={10}
              />
            )}
          </View>

          {/* Input Section */}
          {currentUserId && (
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              className="border-t border-slate-200 bg-white px-4 py-3">
              {/* Reply Banner */}
              {replyTo && (
                <View className="mb-2 flex-row items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <View className="flex-row items-center gap-2">
                    <Reply size={16} color="#64748b" />
                    <Text className="text-sm text-slate-500">
                      Replying to{' '}
                      <Text className="font-semibold text-slate-900">{replyTo.name}</Text>
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setReplyTo(null)} className="p-1">
                    <X size={16} color="#64748b" />
                  </TouchableOpacity>
                </View>
              )}

              {/* Input */}
              <View className="flex-row items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
                <TextInput
                  ref={inputRef}
                  placeholder="Add a comment..."
                  value={newComment}
                  onChangeText={setNewComment}
                  onSubmitEditing={handleSendComment}
                  editable={!addCommentMutation.isPending}
                  className="flex-1 text-slate-900"
                  multiline
                />
                <TouchableOpacity
                  onPress={handleSendComment}
                  disabled={!newComment.trim() || addCommentMutation.isPending}
                  className={`h-9 w-9 items-center justify-center rounded-full ${
                    newComment.trim() && !addCommentMutation.isPending
                      ? 'bg-blue-600'
                      : 'bg-slate-300'
                  }`}>
                  {addCommentMutation.isPending ? (
                    <Text className="text-xs text-white">...</Text>
                  ) : (
                    <Send size={18} color="#ffffff" />
                  )}
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          )}
        </View>
      </View>
    </Modal>
  );
}
