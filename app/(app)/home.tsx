import { useCallback } from 'react';
import { ScrollView, View, RefreshControl } from 'react-native';
import { Appbar } from 'react-native-paper';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import { useHome } from '@/hooks/useHome';
import { useTheme } from '@/contexts/ThemeContext';
import {
  FeedTabs,
  PostComposer,
  ProjectFeedCard,
  EmptyState,
  FeedSkeleton,
  ComposerSkeleton,
  CommentModal,
  ProjectSubmitModal,
} from '@/components/home';

type RootParamList = {
  '(app)': undefined;
};

export default function HomeScreen() {
  const navigation = useNavigation<DrawerNavigationProp<RootParamList>>();
  const { isDark, toggleTheme } = useTheme();
  const {
    user,
    projects,
    activeTab,
    followingIds,
    isLoading,
    isModalOpen,
    commentModalOpen,
    selectedProject,
    handleTabChange,
    handleProjectSubmitSuccess,
    handleLike,
    handleFollow,
    handleOpenComments,
    handleCloseComments,
    handleCommentCountChange,
    openModal,
    closeModal,
  } = useHome();

  const onRefresh = useCallback(() => {
    // The query will automatically refetch when invalidated
  }, []);

  const renderContent = () => {
    if (isLoading && projects.length === 0) {
      return (
        <>
          <ComposerSkeleton />
          <FeedSkeleton />
        </>
      );
    }

    if (projects.length === 0 && !isLoading) {
      return <EmptyState type={activeTab} onOpenModal={openModal} />;
    }

    return projects.map((project) => (
      <ProjectFeedCard
        key={project.id}
        project={project}
        currentUserId={user?.id}
        onLike={handleLike}
        onOpenComments={handleOpenComments}
        followingIds={followingIds}
        onFollow={handleFollow}
      />
    ));
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {/* App Header with Theme Toggle */}
      <Appbar.Header className={isDark ? 'bg-slate-900' : 'bg-white'}>
        <Appbar.Action
          icon="menu"
          color={isDark ? '#ffffff' : '#0f172a'}
          onPress={() => {
            try {
              navigation.openDrawer();
            } catch (_e) {
              console.log('Drawer not available');
            }
          }}
        />
        <Appbar.Content
          title="Revlio"
          titleStyle={{ color: isDark ? '#ffffff' : '#0f172a', fontWeight: 'bold' }}
        />
        <Appbar.Action
          icon={isDark ? 'weather-sunny' : 'weather-night'}
          color={isDark ? '#ffffff' : '#0f172a'}
          onPress={toggleTheme}
        />
      </Appbar.Header>

      {/* Feed Content */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && projects.length > 0}
            onRefresh={onRefresh}
            tintColor={isDark ? '#60a5fa' : '#2563eb'}
            colors={[isDark ? '#60a5fa' : '#2563eb']}
          />
        }>
        {/* Feed Tabs */}
        <FeedTabs
          activeTab={activeTab}
          onTabChange={handleTabChange}
          projectCount={projects.length}
          isLoading={isLoading}
        />

        {/* Composer */}
        <PostComposer user={user} onOpenModal={openModal} />

        {/* Feed */}
        {renderContent()}

        {/* Bottom Spacer */}
        <View className="h-8" />
      </ScrollView>

      {/* Modals */}
      <ProjectSubmitModal
        isVisible={isModalOpen}
        onClose={closeModal}
        onSuccess={handleProjectSubmitSuccess}
      />

      <CommentModal
        projectId={selectedProject?.id || null}
        projectTitle={selectedProject?.title || ''}
        projectOwnerId={selectedProject?.owner?.id || ''}
        currentUserId={user?.id}
        isVisible={commentModalOpen}
        onClose={handleCloseComments}
        onCommentCountChange={handleCommentCountChange}
      />
    </View>
  );
}
