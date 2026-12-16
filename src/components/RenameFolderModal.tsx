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
  const rename = useRenameFolder();

  useEffect(() => {
    if (folder) setName(folder.name);
  }, [folder]);

  function handleClose() {
    setName('');
    onClose();
  }

  function handleConfirm() {
    const trimmed = name.trim();
    if (!trimmed || !folder) return;
    rename.mutate(
      { folderId: folder.id, name: trimmed },
      { onSuccess: handleClose },
    );
  }

  const unchanged = name.trim() === folder?.name;

  return (
    <Modal
      visible={!!folder}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Rename folder</Text>

          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            autoFocus
            selectTextOnFocus
            returnKeyType="done"
            onSubmitEditing={handleConfirm}
            placeholder="Folder name"
            placeholderTextColor="#9ca3af"
          />

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={handleClose} disabled={rename.isPending}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmBtn,
                (!name.trim() || unchanged || rename.isPending) && styles.confirmBtnDisabled,
              ]}
              onPress={handleConfirm}
              disabled={!name.trim() || unchanged || rename.isPending}
            >
              {rename.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.confirmText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 360,
    gap: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  confirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#6366f1',
    minWidth: 60,
    alignItems: 'center',
  },
  confirmBtnDisabled: {
    backgroundColor: '#a5b4fc',
  },
  confirmText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
});
