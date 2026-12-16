import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Folder } from '@/types/api';

interface Props {
  folder: Folder;
  depth: number;
  isDeleting: boolean;
  onCreateChild: (folder: Folder) => void;
  onRename: (folder: Folder) => void;
  onMove: (folder: Folder) => void;
  onDelete: (folder: Folder) => void;
}

export function FolderTreeItem({
  folder,
  depth,
  isDeleting,
  onCreateChild,
  onRename,
  onMove,
  onDelete,
}: Props) {
  function openMenu() {
    Alert.alert(folder.name, undefined, [
      { text: 'New subfolder', onPress: () => onCreateChild(folder) },
      { text: 'Rename', onPress: () => onRename(folder) },
      { text: 'Move', onPress: () => onMove(folder) },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Alert.alert(
            'Delete folder',
            `"${folder.name}" and all its subfolders and pages will be permanently deleted.`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () => onDelete(folder),
              },
            ],
          );
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  return (
    <View style={[styles.row, { paddingLeft: 16 + depth * 20 }]}>
      <Text style={styles.icon}>📁</Text>
      <Text style={styles.name} numberOfLines={1}>
        {folder.name}
      </Text>
      <TouchableOpacity
        style={styles.menuBtn}
        onPress={openMenu}
        disabled={isDeleting}
        accessibilityLabel={`Actions for ${folder.name}`}
        accessibilityRole="button"
      >
        <Text style={styles.menuBtnText}>⋮</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingRight: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
    gap: 8,
  },
  icon: { fontSize: 16 },
  name: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  menuBtn: {
    padding: 6,
  },
  menuBtnText: {
    fontSize: 20,
    color: '#6b7280',
    lineHeight: 22,
  },
});
