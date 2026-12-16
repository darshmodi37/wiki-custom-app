import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMoveFolder } from '@/hooks/useFolders';
import { buildFlatTree, getDescendantIds } from '@/lib/folderTree';
import type { Folder } from '@/types/api';

interface Props {
  folder: Folder | null;
  allFolders: Folder[];
  onClose: () => void;
}

export function MoveFolderModal({ folder, allFolders, onClose }: Props) {
  const move = useMoveFolder();

  if (!folder) return null;

  const excludedIds = getDescendantIds(allFolders, folder.id);
  const tree = buildFlatTree(allFolders).filter((f) => !excludedIds.has(f.id));

  function handleMove(parentId: string | null) {
    if (!folder) return;
    move.mutate({ folderId: folder.id, parentId }, { onSuccess: onClose });
  }

  return (
    <Modal
      visible={!!folder}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              Move "{folder.name}"
            </Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Close">
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          {move.isPending && (
            <View style={styles.pending}>
              <ActivityIndicator color="#6366f1" />
            </View>
          )}

          <FlatList
            data={tree}
            keyExtractor={(f) => f.id}
            ListHeaderComponent={
              <TouchableOpacity
                style={styles.row}
                onPress={() => handleMove(null)}
                disabled={move.isPending}
              >
                <Text style={styles.rootLabel}>/ (root)</Text>
                {folder.parentId === null && <Text style={styles.currentTag}>current</Text>}
              </TouchableOpacity>
            }
            renderItem={({ item }) => {
              const isCurrent = item.id === folder.parentId;
              return (
                <TouchableOpacity
                  style={[styles.row, { paddingLeft: 16 + item.depth * 20 }]}
                  onPress={() => handleMove(item.id)}
                  disabled={move.isPending}
                >
                  <Text style={styles.icon}>📁</Text>
                  <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                  {isCurrent && <Text style={styles.currentTag}>current</Text>}
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={styles.list}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '75%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
    marginRight: 12,
  },
  closeBtn: {
    fontSize: 16,
    color: '#6b7280',
    padding: 4,
  },
  pending: {
    padding: 12,
    alignItems: 'center',
  },
  list: {
    paddingBottom: 32,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f3f4f6',
    gap: 8,
  },
  icon: { fontSize: 15 },
  name: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  rootLabel: {
    flex: 1,
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  currentTag: {
    fontSize: 11,
    color: '#6366f1',
    fontWeight: '600',
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
});
