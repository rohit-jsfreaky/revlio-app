import { useApiQuery } from '@/hooks/useApiQuery';

type DashboardResponse = {
  stats: {
    credits: number;
    projectsSubmitted: number;
    reviewsCompleted: number;
    totalEarned: number;
  };
};

export function useDashboardData() {
  return useApiQuery<DashboardResponse>(['dashboard'], '/api/mobile/dashboard');
}
