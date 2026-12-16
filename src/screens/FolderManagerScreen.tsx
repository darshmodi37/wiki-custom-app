import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CreateFolderModal } from '@/components/CreateFolderModal';
import { FolderTreeItem } from '@/components/FolderTreeItem';
import { MoveFolderModal } from '@/components/MoveFolderModal';
import { RenameFolderModal } from '@/components/RenameFolderModal';
import { useDeleteFolder, useFolders } from '@/hooks/useFolders';
import type { Folder } from '@/types/api';

interface FlatNode {
  folder: Folder;
  depth: number;
}

function flattenTree(folders: Folder[], parentId: string | null = null, depth = 0): FlatNode[] {
  return folders
    .filter((f) => f.parentId === parentId)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name))
    .flatMap((f) => [{ folder: f, depth }, ...flattenTree(folders, f.id, depth + 1)]);
}

export function FolderManagerScreen() {
  const { data: folders = [], isLoading, isError } = useFolders();
  const deleteFolder = useDeleteFolder();

  const [createOpen, setCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<Folder | null>(null);
  const [moveTarget, setMoveTarget] = useState<Folder | null>(null);

  function handleDelete(folder: Folder) {
    Alert.alert(
      'Delete folder',
      `"${folder.name}" and all its sub-folders and pages will be permanently deleted. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteFolder.mutate(folder.id),
        },
      ],
    );
  }

  const flatNodes = flattenTree(folders);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Folders</Text>
        <TouchableOpacity style={styles.newBtn} onPress={() => setCreateOpen(true)}>
          <Text style={styles.newBtnText}>+ New folder</Text>
        </TouchableOpacity>
      </View>

      {isLoading && (
        <View style={styles.state}>
          <Text style={styles.stateText}>Loading…</Text>
        </View>
      )}

      {isError && (
        <View style={styles.state}>
          <Text style={styles.stateText}>Failed to load folders.</Text>
        </View>
      )}

      {!isLoading && !isError && flatNodes.length === 0 && (
        <View style={styles.state}>
          <Text style={styles.stateText}>No folders yet. Tap "+ New folder" to create one.</Text>
        </View>
      )}

      <FlatList
        data={flatNodes}
        keyExtractor={(node) => node.folder.id}
        renderItem={({ item }) => (
          <FolderTreeItem
            folder={item.folder}
            depth={item.depth}
            onRename={setRenameTarget}
            onMove={setMoveTarget}
            onDelete={handleDelete}
          />
        )}
      />

      <CreateFolderModal
        visible={createOpen}
        folders={folders}
        onClose={() => setCreateOpen(false)}
      />

      <RenameFolderModal
        folder={renameTarget}
        onClose={() => setRenameTarget(null)}
      />

      <MoveFolderModal
        folder={moveTarget}
        folders={folders}
        onClose={() => setMoveTarget(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  title: { fontSize: 20, fontWeight: '700', color: '#111827' },
  newBtn: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  stateText: { fontSize: 15, color: '#6b7280', textAlign: 'center' },
});
