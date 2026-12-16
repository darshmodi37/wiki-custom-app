import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { CreateFolderRequest, Folder, MoveFolderRequest, RenameFolderRequest } from '@/types/api';

const FOLDERS_KEY = ['folders'] as const;

export function useFolders() {
  return useQuery<Folder[]>({
    queryKey: FOLDERS_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<Folder[]>('/folders');
      return data;
    },
  });
}

export function useCreateFolder() {
  const queryClient = useQueryClient();
  return useMutation<Folder, Error, CreateFolderRequest>({
    mutationFn: async (body) => {
      const { data } = await apiClient.post<Folder>('/folders', body);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FOLDERS_KEY }),
  });
}

export function useRenameFolder(id: string) {
  const queryClient = useQueryClient();
  return useMutation<Folder, Error, RenameFolderRequest>({
    mutationFn: async (body) => {
      const { data } = await apiClient.patch<Folder>(`/folders/${id}`, body);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FOLDERS_KEY }),
  });
}

export function useMoveFolder(id: string) {
  const queryClient = useQueryClient();
  return useMutation<Folder, Error, MoveFolderRequest>({
    mutationFn: async (body) => {
      const { data } = await apiClient.put<Folder>(`/folders/${id}/parent`, body);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FOLDERS_KEY }),
  });
}

export function useDeleteFolder() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await apiClient.delete(`/folders/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FOLDERS_KEY }),
  });
}
