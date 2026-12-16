import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type {
  CreateFolderRequest,
  Folder,
  MoveFolderRequest,
  RenameFolderRequest,
  UpdateVisibilityRequest,
} from '@/types/api';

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

export function useCreateFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, parentId }: CreateFolderRequest) => {
      const { data } = await apiClient.post<Folder>(
        '/folders',
        { name, parentId } satisfies CreateFolderRequest,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: foldersKey }),
  });
}

export function useRenameFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ folderId, name }: { folderId: string; name: string }) => {
      const { data } = await apiClient.patch<Folder>(
        `/folders/${folderId}`,
        { name } satisfies RenameFolderRequest,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: foldersKey }),
  });
}

export function useMoveFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      folderId,
      parentId,
    }: {
      folderId: string;
      parentId: string | null;
    }) => {
      const { data } = await apiClient.patch<Folder>(
        `/folders/${folderId}/parent`,
        { parentId } satisfies MoveFolderRequest,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: foldersKey }),
  });
}

export function useDeleteFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (folderId: string) => {
      await apiClient.delete(`/folders/${folderId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: foldersKey }),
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
