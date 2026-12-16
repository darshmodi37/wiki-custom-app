import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFolders, useDeleteFolder } from '@/hooks/useFolders';
import { buildFlatTree } from '@/lib/folderTree';
import { FolderTreeItem } from '@/components/FolderTreeItem';
import { CreateFolderModal } from '@/components/CreateFolderModal';
import { RenameFolderModal } from '@/components/RenameFolderModal';
import { MoveFolderModal } from '@/components/MoveFolderModal';
import type { Folder } from '@/types/api';

export function FolderManagementScreen() {
  const { data: folders = [], isLoading, isError, refetch } = useFolders();
  const deleteFolder = useDeleteFolder();

  const [createParent, setCreateParent] = useState<Folder | 'root' | null>(null);
  const [renameTarget, setRenameTarget] = useState<Folder | null>(null);
  const [moveTarget, setMoveTarget] = useState<Folder | null>(null);

  const tree = buildFlatTree(folders);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>Failed to load folders.</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Folders</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setCreateParent('root')}
          accessibilityLabel="New root folder"
        >
          <Text style={styles.addBtnText}>+ New folder</Text>
        </TouchableOpacity>
      </View>

      {tree.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No folders yet</Text>
          <Text style={styles.emptyBody}>
            Tap "+ New folder" to create the first folder in your knowledge base.
          </Text>
        </View>
      ) : (
        <FlatList
          data={tree}
          keyExtractor={(f) => f.id}
          renderItem={({ item }) => (
            <FolderTreeItem
              folder={item}
              depth={item.depth}
              isDeleting={deleteFolder.isPending}
              onCreateChild={(f) => setCreateParent(f)}
              onRename={(f) => setRenameTarget(f)}
              onMove={(f) => setMoveTarget(f)}
              onDelete={(f) => deleteFolder.mutate(f.id)}
            />
          )}
          contentContainerStyle={styles.list}
        />
      )}

      <CreateFolderModal
        parentFolder={createParent === 'root' ? null : createParent}
        visible={createParent !== null}
        onClose={() => setCreateParent(null)}
      />

      <RenameFolderModal
        folder={renameTarget}
        onClose={() => setRenameTarget(null)}
      />

      <MoveFolderModal
        folder={moveTarget}
        allFolders={folders}
        onClose={() => setMoveTarget(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  addBtn: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  list: {
    paddingBottom: 24,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 20,
  },
  errorText: {
    fontSize: 15,
    color: '#ef4444',
    marginBottom: 12,
  },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6366f1',
  },
  retryText: {
    color: '#6366f1',
    fontWeight: '600',
  },
});
