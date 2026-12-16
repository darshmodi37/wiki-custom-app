import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { FlatNode } from '../types/wiki';

interface Props {
  node: FlatNode;
  isDropTarget: boolean;
  isDragging: boolean;
}

const INDENT = 20;

export function FolderTreeItem({ node, isDropTarget, isDragging }: Props) {
  const icon = node.kind === 'folder' ? '📁' : '📄';

  return (
    <View
      style={[
        styles.row,
        { paddingLeft: 16 + node.depth * INDENT },
        isDropTarget && styles.dropTarget,
        isDragging && styles.dragging,
      ]}
    >
      <Text style={styles.handle}>⠿</Text>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.label} numberOfLines={1}>
        {node.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingRight: 16,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  dropTarget: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
    borderWidth: 1,
    borderRadius: 6,
  },
  dragging: {
    opacity: 0.5,
  },
  handle: {
    fontSize: 18,
    color: '#9ca3af',
    marginRight: 8,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  label: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
});
