import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { PageShare, UpsertPageShareRequest } from '@/types/api';

function sharesKey(pageId: string) {
  return ['page-shares', pageId] as const;
}

export function usePageShares(pageId: string) {
  return useQuery<PageShare[]>({
    queryKey: sharesKey(pageId),
    queryFn: async () => {
      const { data } = await apiClient.get<PageShare[]>(`/pages/${pageId}/shares`);
      return data;
    },
    enabled: !!pageId,
  });
}

export function useUpsertShare(pageId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, accessLevel }: { userId: string; accessLevel: UpsertPageShareRequest['accessLevel'] }) => {
      const { data } = await apiClient.put<PageShare>(
        `/pages/${pageId}/shares/${userId}`,
        { accessLevel } satisfies UpsertPageShareRequest,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sharesKey(pageId) }),
  });
}

export function useRevokeShare(pageId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      await apiClient.delete(`/pages/${pageId}/shares/${userId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sharesKey(pageId) }),
  });
}
