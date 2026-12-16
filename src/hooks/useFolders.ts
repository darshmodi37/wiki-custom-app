import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { Folder, UpdateVisibilityRequest } from '@/types/api';

const foldersKey = ['folders'] as const;

export function useFolders() {
  return useQuery<Folder[]>({
    queryKey: foldersKey,
    queryFn: async () => {
      const { data } = await apiClient.get<Folder[]>('/folders');
      return data;
    },
  });
}

export function useUpdateFolderVisibility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      folderId,
      visibility,
    }: {
      folderId: string;
      visibility: UpdateVisibilityRequest['visibility'];
    }) => {
      const { data } = await apiClient.patch<Folder>(
        `/folders/${folderId}/visibility`,
        { visibility } satisfies UpdateVisibilityRequest,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: foldersKey }),
  });
}
