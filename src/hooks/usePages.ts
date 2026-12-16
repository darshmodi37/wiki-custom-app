import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { CreatePageRequest, Page, UpdatePageRequest } from '@/types/api';

const pagesKey = (folderId: string) => ['pages', folderId] as const;
const pageKey = (pageId: string) => ['page', pageId] as const;

export function usePages(folderId: string) {
  return useQuery<Page[]>({
    queryKey: pagesKey(folderId),
    queryFn: async () => {
      const { data } = await apiClient.get<Page[]>('/pages', {
        params: { folderId },
      });
      return data;
    },
    enabled: !!folderId,
  });
}

export function usePage(pageId: string) {
  return useQuery<Page>({
    queryKey: pageKey(pageId),
    queryFn: async () => {
      const { data } = await apiClient.get<Page>(`/pages/${pageId}`);
      return data;
    },
    enabled: !!pageId,
  });
}

export function useCreatePage() {
  const queryClient = useQueryClient();
  return useMutation<Page, Error, CreatePageRequest>({
    mutationFn: async (body) => {
      const { data } = await apiClient.post<Page>('/pages', body);
      return data;
    },
    onSuccess: (page) => {
      queryClient.invalidateQueries({ queryKey: pagesKey(page.folderId) });
    },
  });
}

export function useUpdatePage(pageId: string) {
  const queryClient = useQueryClient();
  return useMutation<Page, Error, UpdatePageRequest>({
    mutationFn: async (body) => {
      const { data } = await apiClient.patch<Page>(`/pages/${pageId}`, body);
      return data;
    },
    onSuccess: (page) => {
      queryClient.invalidateQueries({ queryKey: pageKey(pageId) });
      queryClient.invalidateQueries({ queryKey: pagesKey(page.folderId) });
    },
  });
}

export function useDeletePage() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, { pageId: string; folderId: string }>({
    mutationFn: async ({ pageId }) => {
      await apiClient.delete(`/pages/${pageId}`);
    },
    onSuccess: (_, { folderId }) => {
      queryClient.invalidateQueries({ queryKey: pagesKey(folderId) });
    },
  });
}
