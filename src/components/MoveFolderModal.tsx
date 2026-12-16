import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMoveFolder } from '@/hooks/useFolders';
import type { Folder } from '@/types/api';

interface Props {
  folder: Folder | null;
  folders: Folder[];
  onClose: () => void;
}

function isDescendantOrSelf(id: string, targetId: string, folders: Folder[]): boolean {
  if (id === targetId) return true;
  const children = folders.filter((f) => f.parentId === targetId);
  return children.some((c) => isDescendantOrSelf(id, c.id, folders));
}

export function MoveFolderModal({ folder, folders, onClose }: Props) {
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const move = useMoveFolder(folder?.id ?? '');

  const eligible = folder
    ? folders.filter((f) => !isDescendantOrSelf(f.id, folder.id, folders))
    : folders;

  function handleConfirm() {
    if (!folder) return;
    move.mutate({ parentId: selectedParentId }, { onSuccess: handleClose });
  }

  function handleClose() {
    setSelectedParentId(null);
    onClose();
  }

  return (
    <Modal
      visible={!!folder}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Move "{folder?.name}"</Text>
          <TouchableOpacity onPress={handleClose}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Move to</Text>
        <ScrollView style={styles.list}>
          <TouchableOpacity
            style={[styles.item, selectedParentId === null && styles.itemSelected]}
            onPress={() => setSelectedParentId(null)}
          >
            <Text style={[styles.itemText, selectedParentId === null && styles.itemTextSelected]}>
              Root (no parent)
            </Text>
          </TouchableOpacity>
          {eligible.map((f) => (
            <TouchableOpacity
              key={f.id}
              style={[styles.item, selectedParentId === f.id && styles.itemSelected]}
              onPress={() => setSelectedParentId(f.id)}
            >
              <Text style={[styles.itemText, selectedParentId === f.id && styles.itemTextSelected]}>
                {f.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.confirmBtn, move.isPending && styles.confirmBtnDisabled]}
            onPress={handleConfirm}
            disabled={move.isPending}
          >
            {move.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.confirmBtnText}>Move Here</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  title: { fontSize: 17, fontWeight: '600', flex: 1, marginRight: 8 },
  cancel: { fontSize: 15, color: '#6366f1' },
  sectionTitle: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: { flex: 1 },
  item: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  itemSelected: { backgroundColor: '#eef2ff' },
  itemText: { fontSize: 15, color: '#374151' },
  itemTextSelected: { color: '#6366f1', fontWeight: '600' },
  footer: { padding: 16 },
  confirmBtn: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmBtnDisabled: { opacity: 0.4 },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
