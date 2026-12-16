import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { FolderGroupGrant, FolderUserGrant } from '@/types/api';

const userGrantsKey = (folderId: string) => ['folder-grants-users', folderId] as const;
const groupGrantsKey = (folderId: string) => ['folder-grants-groups', folderId] as const;

export function useFolderUserGrants(folderId: string) {
  return useQuery<FolderUserGrant[]>({
    queryKey: userGrantsKey(folderId),
    queryFn: async () => {
      const { data } = await apiClient.get<FolderUserGrant[]>(
        `/folders/${folderId}/grants/users`,
      );
      return data;
    },
    enabled: !!folderId,
  });
}

export function useFolderGroupGrants(folderId: string) {
  return useQuery<FolderGroupGrant[]>({
    queryKey: groupGrantsKey(folderId),
    queryFn: async () => {
      const { data } = await apiClient.get<FolderGroupGrant[]>(
        `/folders/${folderId}/grants/groups`,
      );
      return data;
    },
    enabled: !!folderId,
  });
}

export function useAddFolderUserGrant(folderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const { data } = await apiClient.put<FolderUserGrant>(
        `/folders/${folderId}/grants/users/${userId}`,
      );
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userGrantsKey(folderId) }),
  });
}

export function useRemoveFolderUserGrant(folderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      await apiClient.delete(`/folders/${folderId}/grants/users/${userId}`);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userGrantsKey(folderId) }),
  });
}

export function useAddFolderGroupGrant(folderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (groupId: string) => {
      const { data } = await apiClient.put<FolderGroupGrant>(
        `/folders/${folderId}/grants/groups/${groupId}`,
      );
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: groupGrantsKey(folderId) }),
  });
}

export function useRemoveFolderGroupGrant(folderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (groupId: string) => {
      await apiClient.delete(`/folders/${folderId}/grants/groups/${groupId}`);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: groupGrantsKey(folderId) }),
  });
}
