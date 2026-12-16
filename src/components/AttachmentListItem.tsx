import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Attachment } from '@/types/api';

interface Props {
  attachment: Attachment;
  onDownload: () => void;
  onDelete: () => void;
  canDelete?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1_048_576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1_048_576).toFixed(1)} MB`;
}

export function AttachmentListItem({ attachment, onDownload, onDelete, canDelete = true }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.icon}>
        <Text style={styles.iconText}>📎</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{attachment.fileName}</Text>
        <Text style={styles.meta}>{formatBytes(attachment.sizeBytes)}</Text>
      </View>
      <TouchableOpacity style={styles.action} onPress={onDownload} accessibilityLabel="Download">
        <Text style={styles.actionText}>↓</Text>
      </TouchableOpacity>
      {canDelete && (
        <TouchableOpacity style={[styles.action, styles.deleteAction]} onPress={onDelete} accessibilityLabel="Delete">
          <Text style={[styles.actionText, styles.deleteText]}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#f0f4ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: { fontSize: 18 },
  info: { flex: 1, minWidth: 0 },
  name: { fontSize: 14, fontWeight: '500', color: '#111' },
  meta: { fontSize: 12, color: '#777', marginTop: 2 },
  action: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  deleteAction: { backgroundColor: '#fce8e8' },
  actionText: { fontSize: 16, color: '#1a73e8' },
  deleteText: { color: '#c62828' },
});
