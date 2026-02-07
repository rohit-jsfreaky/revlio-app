import { useQuery, UseQueryOptions, QueryKey } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api';

export function useApiQuery<TResponse>(
  queryKey: QueryKey,
  path: string,
  options: Omit<UseQueryOptions<TResponse>, 'queryKey' | 'queryFn'> = {}
) {
  return useQuery({
    queryKey,
    queryFn: async () => {
      const response = await apiFetch(path);
      const data = (await response.json()) as TResponse & { error?: string };

      if (!response.ok) {
        throw new Error(data?.error || 'Request failed');
      }

      return data as TResponse;
    },
    ...options,
  });
}
