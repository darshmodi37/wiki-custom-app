import * as DocumentPicker from 'expo-document-picker';
import React from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { AxiosError } from 'axios';
import { AttachmentListItem } from './AttachmentListItem';
import { downloadAndShare, useAttachments, useDeleteAttachment, useUploadAttachment } from '@/hooks/useAttachments';
import { validateAttachment } from '@/lib/attachmentValidation';
import { Attachment } from '@/types/api';

function extractErrorMessage(err: unknown): string {
  const axiosErr = err as AxiosError<{ message?: string }>;
  return axiosErr?.response?.data?.message ?? (err instanceof Error ? err.message : 'Unknown error');
}

interface Props {
  pageId: string;
  canUpload?: boolean;
}

export function AttachmentsSection({ pageId, canUpload = true }: Props) {
  const { data: attachments, isLoading, isError, refetch } = useAttachments(pageId);
  const upload = useUploadAttachment(pageId);
  const remove = useDeleteAttachment(pageId);

  async function handleAttach() {
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (result.canceled || !result.assets?.length) return;
    const asset = result.assets[0];
    const mimeType = asset.mimeType ?? 'application/octet-stream';

    if (asset.size === undefined || asset.size === null) {
      Alert.alert(
        'File size unknown',
        'Could not determine file size — uploading anyway. The server will reject files over 50 MB.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Upload',
            onPress: () =>
              upload.mutate(
                { uri: asset.uri, name: asset.name, mimeType, size: 0 },
                { onError: (err) => Alert.alert('Upload failed', extractErrorMessage(err)) }
              ),
          },
        ]
      );
      return;
    }

    const sizeBytes = asset.size;
    const validationError = validateAttachment(mimeType, sizeBytes);
    if (validationError) {
      Alert.alert('Cannot upload file', validationError);
      return;
    }
    upload.mutate(
      { uri: asset.uri, name: asset.name, mimeType, size: sizeBytes },
      {
        onError: (err) => Alert.alert('Upload failed', extractErrorMessage(err)),
      }
    );
  }

  async function handleDownload(attachment: Attachment) {
    try {
      await downloadAndShare(pageId, attachment);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      Alert.alert('Download failed', message);
    }
  }

  function handleDelete(attachment: Attachment) {
    Alert.alert('Delete attachment', `Remove "${attachment.fileName}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          remove.mutate(attachment.id, {
            onError: (err) => Alert.alert('Delete failed', err.message),
          }),
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Attachments</Text>
        {canUpload && (
          <TouchableOpacity style={styles.attachBtn} onPress={handleAttach} disabled={upload.isPending}>
            {upload.isPending
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={styles.attachBtnText}>+ Attach</Text>}
          </TouchableOpacity>
        )}
      </View>

      {isLoading && <ActivityIndicator style={styles.centered} />}

      {isError && (
        <View style={styles.centered}>
          <Text style={styles.errorText}>Failed to load attachments.</Text>
          <TouchableOpacity onPress={() => refetch()}><Text style={styles.retryText}>Retry</Text></TouchableOpacity>
        </View>
      )}

      {!isLoading && !isError && (!attachments || attachments.length === 0) && (
        <Text style={styles.empty}>No attachments yet.</Text>
      )}

      {attachments && attachments.length > 0 && (
        <FlatList
          data={attachments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AttachmentListItem
              attachment={item}
              onDownload={() => handleDownload(item)}
              onDelete={() => handleDelete(item)}
              canDelete={canUpload}
            />
          )}
          scrollEnabled={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  title: { fontSize: 16, fontWeight: '600', color: '#111' },
  attachBtn: {
    backgroundColor: '#1a73e8',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    minWidth: 90,
    alignItems: 'center',
  },
  attachBtnText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  centered: { alignItems: 'center', paddingVertical: 16 },
  empty: { textAlign: 'center', color: '#999', paddingVertical: 16, fontSize: 14 },
  errorText: { color: '#c62828', marginBottom: 8 },
  retryText: { color: '#1a73e8', fontWeight: '600' },
});
