import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { apiClient, getCallerId } from '@/lib/apiClient';
import { Attachment } from '@/types/api';

const attachmentsKey = (pageId: string) => ['attachments', pageId] as const;

export function useAttachments(pageId: string) {
  return useQuery<Attachment[]>({
    queryKey: attachmentsKey(pageId),
    queryFn: async () => {
      const { data } = await apiClient.get<Attachment[]>(
        `/pages/${pageId}/attachments`
      );
      return data;
    },
  });
}

export function useUploadAttachment(pageId: string) {
  const queryClient = useQueryClient();
  return useMutation<Attachment, Error, { uri: string; name: string; mimeType: string; size: number }>({
    mutationFn: async ({ uri, name, mimeType, size }) => {
      const formData = new FormData();
      formData.append('file', { uri, name, type: mimeType } as unknown as Blob);
      const { data } = await apiClient.post<Attachment>(
        `/pages/${pageId}/attachments`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attachmentsKey(pageId) });
    },
  });
}

export function useDeleteAttachment(pageId: string) {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (attachmentId: string) => {
      await apiClient.delete(`/pages/${pageId}/attachments/${attachmentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attachmentsKey(pageId) });
    },
  });
}

export async function downloadAndShare(pageId: string, attachment: Attachment): Promise<void> {
  const url = `${apiClient.defaults.baseURL}/pages/${pageId}/attachments/${attachment.id}/download`;
  const dest = `${FileSystem.cacheDirectory}${attachment.fileName}`;
  const callerId = getCallerId();
  const headers: Record<string, string> = callerId ? { 'X-Caller-Id': callerId } : {};
  try {
    await FileSystem.downloadAsync(url, dest, { headers });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(dest, { mimeType: attachment.mimeType, dialogTitle: attachment.fileName });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    throw new Error(`Download failed: ${message}`);
  }
}
