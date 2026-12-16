import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Folder } from '@/types/api';

interface Props {
  folder: Folder;
  depth: number;
  onRename: (folder: Folder) => void;
  onMove: (folder: Folder) => void;
  onDelete: (folder: Folder) => void;
}

export function FolderTreeItem({ folder, depth, onRename, onMove, onDelete }: Props) {
  return (
    <View style={[styles.row, { paddingLeft: 16 + depth * 20 }]}>
      <Text style={styles.icon}>📁</Text>
      <Text style={styles.name} numberOfLines={1}>{folder.name}</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onRename(folder)}>
          <Text style={styles.actionText}>Rename</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onMove(folder)}>
          <Text style={styles.actionText}>Move</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onDelete(folder)}>
          <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
        </TouchableOpacity>
      </View>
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
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  name: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 13,
    color: '#6366f1',
    fontWeight: '500',
  },
  deleteText: {
    color: '#ef4444',
  },
});
