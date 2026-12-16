import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { VisibilityPicker } from './VisibilityPicker';
import type { Folder, Visibility } from '@/types/api';

interface Props {
  folder: Folder;
  onVisibilityChange: (folderId: string, visibility: Visibility) => void;
  onManageGrants: (folder: Folder) => void;
  isUpdating: boolean;
}

export function FolderPermissionRow({
  folder,
  onVisibilityChange,
  onManageGrants,
  isUpdating,
}: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.icon}>📁</Text>
      <Text style={styles.name} numberOfLines={1}>{folder.name}</Text>
      <VisibilityPicker
        value={folder.visibility}
        onChange={(v) => onVisibilityChange(folder.id, v)}
        disabled={isUpdating}
      />
      {folder.visibility === 'UserGroup' && (
        <TouchableOpacity
          style={styles.grantsBtn}
          onPress={() => onManageGrants(folder)}
          accessibilityLabel={`Manage grants for ${folder.name}`}
        >
          <Text style={styles.grantsBtnText}>Grants</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
    gap: 8,
  },
  icon: { fontSize: 18 },
  name: { flex: 1, fontSize: 14, fontWeight: '500', color: '#111827' },
  grantsBtn: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  grantsBtnText: { fontSize: 12, fontWeight: '600', color: '#4338ca' },
});
