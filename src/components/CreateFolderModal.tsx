import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useCreateFolder } from '@/hooks/useFolders';
import type { Folder } from '@/types/api';

interface Props {
  visible: boolean;
  folders: Folder[];
  onClose: () => void;
}

export function CreateFolderModal({ visible, folders, onClose }: Props) {
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState<string | null>(null);
  const create = useCreateFolder();

  function handleConfirm() {
    const trimmed = name.trim();
    if (!trimmed) return;
    create.mutate(
      { name: trimmed, parentId: parentId ?? undefined },
      { onSuccess: handleClose },
    );
  }

  function handleClose() {
    setName('');
    setParentId(null);
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>New Folder</Text>
          <TouchableOpacity onPress={handleClose}>
            <Text style={styles.cancel}>Cancel</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Folder name"
          value={name}
          onChangeText={setName}
          autoFocus
        />

        <Text style={styles.sectionTitle}>Parent folder</Text>
        <ScrollView style={styles.list}>
          <TouchableOpacity
            style={[styles.parentItem, parentId === null && styles.parentItemSelected]}
            onPress={() => setParentId(null)}
          >
            <Text style={[styles.parentItemText, parentId === null && styles.parentItemTextSelected]}>
              No parent (root)
            </Text>
          </TouchableOpacity>
          {folders.map((f) => (
            <TouchableOpacity
              key={f.id}
              style={[styles.parentItem, parentId === f.id && styles.parentItemSelected]}
              onPress={() => setParentId(f.id)}
            >
              <Text style={[styles.parentItemText, parentId === f.id && styles.parentItemTextSelected]}>
                {f.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.confirmBtn, (create.isPending || !name.trim()) && styles.confirmBtnDisabled]}
            onPress={handleConfirm}
            disabled={create.isPending || !name.trim()}
          >
            {create.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.confirmBtnText}>Create</Text>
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
  title: { fontSize: 17, fontWeight: '600' },
  cancel: { fontSize: 15, color: '#6366f1' },
  input: {
    margin: 16,
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    fontSize: 15,
  },
  sectionTitle: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: { flex: 1 },
  parentItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  parentItemSelected: { backgroundColor: '#eef2ff' },
  parentItemText: { fontSize: 15, color: '#374151' },
  parentItemTextSelected: { color: '#6366f1', fontWeight: '600' },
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
