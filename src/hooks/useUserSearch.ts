import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { AppUser } from '@/types/api';

export function useUserSearch(query: string) {
  return useQuery<AppUser[]>({
    queryKey: ['user-search', query],
    queryFn: async () => {
      const { data } = await apiClient.get<AppUser[]>('/users', {
        params: { search: query },
      });
      return data;
    },
    enabled: query.trim().length >= 2,
    staleTime: 10_000,
  });
}
