import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

export interface UserData {
  id: string;
  name: string | null;
  email: string;
  avatarUrl: string | null;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  liveUrl: string | null;
  githubUrl: string | null;
  category: string;
  techStack: string[];
  screenshotUrl: string | null;
  status: string;
  reviewsReceived: number;
  createdAt: string;
  owner: {
    id: string;
    name: string | null;
    avatarUrl: string | null;
    position: string | null;
  };
  likeCount: number;
  isLiked: boolean;
  commentCount: number;
}

export function useHome() {
  const [user, setUser] = useState<UserData | null>(null);
  const [activeTab, setActiveTab] = useState('pulse');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const queryClient = useQueryClient();

  // Debounce timers for like mutations
  const likeTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const pendingLikesRef = useRef<Map<string, boolean>>(new Map());

  // Fetch feed with caching
  const { data: feedData, isLoading } = useQuery({
    queryKey: ['projects-feed', activeTab],
    queryFn: async () => {
      const res = await apiFetch(`/api/projects/feed?type=${activeTab}`);
      if (!res.ok) throw new Error('Failed to load feed');
      const data = await res.json();
      return data.projects || [];
    },
    staleTime: 30 * 1000, // 30 seconds
  });

  const projects: Project[] = feedData || [];

  // Fetch following IDs with caching
  const { data: followingData } = useQuery({
    queryKey: ['following-ids'],
    queryFn: async () => {
      const res = await apiFetch('/api/follows?type=following-ids');
      if (!res.ok) throw new Error('Failed to load following');
      const data = await res.json();
      return data.followingIds || [];
    },
    staleTime: 60 * 1000, // 1 minute
  });

  const followingIds = new Set<string>(followingData || []);

  useEffect(() => {
    async function loadUser() {
      try {
        const sessionRes = await apiFetch('/api/auth/mobile/session');
        const sessionData = await sessionRes.json();
        if (sessionData.authenticated && sessionData.user) {
          setUser(sessionData.user);
        }
      } catch (error) {
        console.error('Failed to load user:', error);
      }
    }
    loadUser();

    // Cleanup timers on unmount
    return () => {
      likeTimersRef.current.forEach((timer) => clearTimeout(timer));
      likeTimersRef.current.clear();
    };
  }, []);

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
  }, []);

  const handleProjectSubmitSuccess = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['projects-feed'] });
  }, [queryClient]);

  const likeMutation = useMutation({
    mutationFn: async (projectId: string) => {
      const res = await apiFetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      });
      if (!res.ok) throw new Error('Failed to like');
      return res.json();
    },
    onSuccess: (data, projectId) => {
      // Update cache with actual server state
      queryClient.setQueryData(['projects-feed', activeTab], (old: Project[]) =>
        old.map((p) =>
          p.id === projectId ? { ...p, isLiked: data.liked, likeCount: data.likeCount } : p
        )
      );
      pendingLikesRef.current.delete(projectId);
    },
    onError: (err, projectId) => {
      // Revert optimistic update on error
      queryClient.setQueryData(['projects-feed', activeTab], (old: Project[]) =>
        old.map((p) =>
          p.id === projectId
            ? {
                ...p,
                isLiked: !p.isLiked,
                likeCount: p.isLiked ? p.likeCount - 1 : p.likeCount + 1,
              }
            : p
        )
      );
      pendingLikesRef.current.delete(projectId);
    },
  });

  const handleLike = useCallback(
    (projectId: string) => {
      // Clear existing timer for this project
      const existingTimer = likeTimersRef.current.get(projectId);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      // Instant optimistic UI update
      queryClient.setQueryData(['projects-feed', activeTab], (old: Project[]) =>
        old.map((p) =>
          p.id === projectId
            ? {
                ...p,
                isLiked: !p.isLiked,
                likeCount: p.isLiked ? p.likeCount - 1 : p.likeCount + 1,
              }
            : p
        )
      );

      // Debounce the actual API call (300ms)
      const timer = setTimeout(() => {
        // Only send API request if not already pending
        if (!pendingLikesRef.current.get(projectId)) {
          pendingLikesRef.current.set(projectId, true);
          likeMutation.mutate(projectId);
        }
        likeTimersRef.current.delete(projectId);
      }, 300);

      likeTimersRef.current.set(projectId, timer);
    },
    [activeTab, likeMutation, queryClient]
  );

  const followMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiFetch('/api/follows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) throw new Error('Failed to follow');
      return res.json();
    },
    onMutate: async (userId) => {
      await queryClient.cancelQueries({ queryKey: ['following-ids'] });
      const previous = queryClient.getQueryData(['following-ids']);
      queryClient.setQueryData(['following-ids'], (old: string[] = []) => {
        const isFollowing = old.includes(userId);
        return isFollowing ? old.filter((id) => id !== userId) : [...old, userId];
      });
      return { previous };
    },
    onError: (err, userId, context) => {
      queryClient.setQueryData(['following-ids'], context?.previous);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['following-ids'] });
      queryClient.invalidateQueries({ queryKey: ['projects-feed', 'circle'] });
    },
  });

  const handleFollow = useCallback(
    (userId: string) => {
      followMutation.mutate(userId);
    },
    [followMutation]
  );

  const handleOpenComments = useCallback((project: Project) => {
    setSelectedProject(project);
    setCommentModalOpen(true);
  }, []);

  const handleCloseComments = useCallback(() => {
    setCommentModalOpen(false);
    setSelectedProject(null);
  }, []);

  const handleCommentCountChange = useCallback(
    (count: number) => {
      if (!selectedProject) return;
      queryClient.setQueryData(['projects-feed', activeTab], (old: Project[]) =>
        old.map((p) => (p.id === selectedProject.id ? { ...p, commentCount: count } : p))
      );
    },
    [activeTab, queryClient, selectedProject]
  );

  const openModal = useCallback(() => setIsModalOpen(true), []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  return {
    // Data
    user,
    projects,
    activeTab,
    followingIds,
    isLoading,

    // Modal state
    isModalOpen,
    commentModalOpen,
    selectedProject,

    // Handlers
    handleTabChange,
    handleProjectSubmitSuccess,
    handleLike,
    handleFollow,
    handleOpenComments,
    handleCloseComments,
    handleCommentCountChange,
    openModal,
    closeModal,
  };
}

// Helper function for formatting time
export function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  return `${diffDays}d`;
}

// Category labels
export const categoryLabels: Record<string, string> = {
  saas: 'SaaS',
  tool: 'Tool',
  app: 'App',
  portfolio: 'Portfolio',
  api: 'API',
  open_source: 'Open Source',
  other: 'Other',
};
