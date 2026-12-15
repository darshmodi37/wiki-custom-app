import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUserSearch } from '@/hooks/useUserSearch';
import { useUpsertShare } from '@/hooks/usePageShares';
import type { AppUser, ShareAccessLevel } from '@/types/api';

interface Props {
  pageId: string;
  visible: boolean;
  onClose: () => void;
}

export function AddShareModal({ pageId, visible, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);
  const [accessLevel, setAccessLevel] = useState<ShareAccessLevel>('View');

  const { data: users = [], isFetching } = useUserSearch(query);
  const upsert = useUpsertShare(pageId);

  function handleConfirm() {
    if (!selectedUser) return;
    upsert.mutate(
      { userId: selectedUser.id, accessLevel },
      {
        onSuccess: () => {
          handleClose();
        },
      },
    );
  }

  function handleClose() {
    setQuery('');
    setSelectedUser(null);
    setAccessLevel('View');
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Share with someone</Text>
          <TouchableOpacity onPress={handleClose} accessibilityLabel="Close">
            <Text style={styles.closeBtn}>Close</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or email…"
          value={query}
          onChangeText={(t) => { setQuery(t); setSelectedUser(null); }}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />

        {isFetching && <ActivityIndicator style={styles.spinner} />}

        {!selectedUser && (
          <FlatList
            data={users}
            keyExtractor={(u) => u.id}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.userItem} onPress={() => setSelectedUser(item)}>
                <Text style={styles.userName}>{item.name}</Text>
                <Text style={styles.userEmail}>{item.email}</Text>
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="handled"
          />
        )}

        {selectedUser && (
          <View style={styles.selectedSection}>
            <Text style={styles.selectedLabel}>
              Sharing with <Text style={styles.bold}>{selectedUser.name}</Text>
            </Text>

            <Text style={styles.sectionTitle}>Access level</Text>
            <View style={styles.accessRow}>
              {(['View', 'Edit'] as ShareAccessLevel[]).map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[styles.accessBtn, accessLevel === level && styles.accessBtnActive]}
                  onPress={() => setAccessLevel(level)}
                >
                  <Text style={[styles.accessBtnText, accessLevel === level && styles.accessBtnTextActive]}>
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.hint}>
              {accessLevel === 'View'
                ? 'Can view published pages only. Draft pages are hidden.'
                : 'Can view and edit draft content.'}
            </Text>

            <TouchableOpacity
              style={[styles.confirmBtn, upsert.isPending && styles.confirmBtnDisabled]}
              onPress={handleConfirm}
              disabled={upsert.isPending}
            >
              {upsert.isPending
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.confirmBtnText}>Share</Text>
              }
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
  },
  closeBtn: {
    fontSize: 15,
    color: '#6366f1',
  },
  searchInput: {
    margin: 16,
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    fontSize: 15,
  },
  spinner: {
    marginVertical: 8,
  },
  userItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  userName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111827',
  },
  userEmail: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  selectedSection: {
    padding: 16,
  },
  selectedLabel: {
    fontSize: 15,
    marginBottom: 20,
    color: '#374151',
  },
  bold: {
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  accessRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  accessBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  accessBtnActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  accessBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  accessBtnTextActive: {
    color: '#fff',
  },
  hint: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 24,
  },
  confirmBtn: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmBtnDisabled: {
    opacity: 0.6,
  },
  confirmBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
