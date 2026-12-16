import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRenameFolder } from '@/hooks/useFolders';
import type { Folder } from '@/types/api';

interface Props {
  folder: Folder | null;
  onClose: () => void;
}

export function RenameFolderModal({ folder, onClose }: Props) {
  const [name, setName] = useState('');
  const rename = useRenameFolder(folder?.id ?? '');

  useEffect(() => {
    if (folder) setName(folder.name);
  }, [folder]);

  function handleConfirm() {
    const trimmed = name.trim();
    if (!trimmed || !folder) return;
    rename.mutate({ name: trimmed }, { onSuccess: onClose });
  }

  function handleClose() {
    setName('');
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
          <Text style={styles.title}>Rename Folder</Text>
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

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.confirmBtn, (rename.isPending || !name.trim()) && styles.confirmBtnDisabled]}
            onPress={handleConfirm}
            disabled={rename.isPending || !name.trim()}
          >
            {rename.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.confirmBtnText}>Save</Text>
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
