import { useMutation, UseMutationOptions } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api';

type ApiMutationOptions<TData, TVariables> = Omit<
  UseMutationOptions<TData, Error, TVariables>,
  'mutationFn'
>;

export function useApiMutation<TData, TVariables>(
  path: string,
  options: ApiMutationOptions<TData, TVariables> = {}
) {
  return useMutation({
    mutationFn: async (variables: TVariables) => {
      const response = await apiFetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(variables),
      });

      const data = (await response.json()) as TData & { error?: string };

      if (!response.ok) {
        throw new Error(data?.error || 'Request failed');
      }

      return data as TData;
    },
    ...options,
  });
}
