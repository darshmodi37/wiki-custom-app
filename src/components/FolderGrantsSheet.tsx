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
import {
  useAddFolderGroupGrant,
  useAddFolderUserGrant,
  useFolderGroupGrants,
  useFolderUserGrants,
  useRemoveFolderGroupGrant,
  useRemoveFolderUserGrant,
} from '@/hooks/useFolderGrants';
import { useGroups } from '@/hooks/useGroups';
import { useUserSearch } from '@/hooks/useUserSearch';
import type { Folder } from '@/types/api';

interface Props {
  folder: Folder | null;
  onClose: () => void;
}

export function FolderGrantsSheet({ folder, onClose }: Props) {
  const [userQuery, setUserQuery] = useState('');
  const folderId = folder?.id ?? '';

  const userGrants = useFolderUserGrants(folderId);
  const groupGrants = useFolderGroupGrants(folderId);
  const addUserGrant = useAddFolderUserGrant(folderId);
  const removeUserGrant = useRemoveFolderUserGrant(folderId);
  const addGroupGrant = useAddFolderGroupGrant(folderId);
  const removeGroupGrant = useRemoveFolderGroupGrant(folderId);
  const groups = useGroups();
  const userSearch = useUserSearch(userQuery);

  const grantedUserIds = new Set((userGrants.data ?? []).map((g) => g.userId));
  const grantedGroupIds = new Set((groupGrants.data ?? []).map((g) => g.groupId));

  function handleClose() {
    setUserQuery('');
    onClose();
  }

  return (
    <Modal
      visible={!!folder}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              Grants — {folder?.name ?? ''}
            </Text>
            <TouchableOpacity onPress={handleClose} accessibilityLabel="Close grants panel">
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {/* User grants */}
            <Text style={styles.sectionLabel}>Users</Text>
            {userGrants.isLoading && <ActivityIndicator style={styles.spinner} />}
            {(userGrants.data ?? []).map((grant) => (
              <View key={grant.userId} style={styles.grantRow}>
                <View style={styles.grantAvatar}>
                  <Text style={styles.avatarText}>
                    {grant.userName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.grantInfo}>
                  <Text style={styles.grantName}>{grant.userName}</Text>
                  <Text style={styles.grantEmail}>{grant.userEmail}</Text>
                </View>
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => removeUserGrant.mutate(grant.userId)}
                  accessibilityLabel={`Remove grant for ${grant.userName}`}
                >
                  <Text style={styles.removeBtnText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ))}

            <Text style={styles.addLabel}>Add user</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or email…"
              placeholderTextColor="#9ca3af"
              value={userQuery}
              onChangeText={setUserQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {userQuery.length >= 2 && userSearch.isLoading && (
              <ActivityIndicator style={styles.spinner} />
            )}
            {userQuery.length >= 2 &&
              (userSearch.data ?? [])
                .filter((u) => !grantedUserIds.has(u.id))
                .map((user) => (
                  <TouchableOpacity
                    key={user.id}
                    style={styles.searchResultRow}
                    onPress={() => {
                      addUserGrant.mutate(user.id);
                      setUserQuery('');
                    }}
                  >
                    <Text style={styles.searchResultName}>{user.name}</Text>
                    <Text style={styles.searchResultSub}>{user.email}</Text>
                  </TouchableOpacity>
                ))}

            {/* Group grants */}
            <Text style={[styles.sectionLabel, styles.sectionLabelSpaced]}>Groups</Text>
            {groupGrants.isLoading && <ActivityIndicator style={styles.spinner} />}
            {(groupGrants.data ?? []).map((grant) => (
              <View key={grant.groupId} style={styles.grantRow}>
                <View style={[styles.grantAvatar, styles.groupAvatar]}>
                  <Text style={styles.avatarText}>G</Text>
                </View>
                <Text style={[styles.grantName, styles.grantNameFull]}>
                  {grant.groupName}
                </Text>
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => removeGroupGrant.mutate(grant.groupId)}
                  accessibilityLabel={`Remove grant for ${grant.groupName}`}
                >
                  <Text style={styles.removeBtnText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ))}

            <Text style={styles.addLabel}>Add group</Text>
            {groups.isLoading && <ActivityIndicator style={styles.spinner} />}
            {(groups.data ?? [])
              .filter((g) => !grantedGroupIds.has(g.id))
              .map((group) => (
                <TouchableOpacity
                  key={group.id}
                  style={styles.searchResultRow}
                  onPress={() => addGroupGrant.mutate(group.id)}
                >
                  <Text style={styles.searchResultName}>{group.name}</Text>
                  <Text style={styles.searchResultSub}>
                    {group.memberCount} member{group.memberCount !== 1 ? 's' : ''}
                  </Text>
                </TouchableOpacity>
              ))}
          </ScrollView>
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
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  title: { fontSize: 17, fontWeight: '700', color: '#111827', flex: 1, marginRight: 12 },
  closeBtn: { fontSize: 18, color: '#6b7280', padding: 4 },
  content: { padding: 16, paddingBottom: 48 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  sectionLabelSpaced: { marginTop: 24 },
  grantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f3f4f6',
  },
  grantAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  groupAvatar: { backgroundColor: '#10b981' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  grantInfo: { flex: 1, minWidth: 0 },
  grantName: { fontSize: 14, fontWeight: '500', color: '#111827' },
  grantNameFull: { flex: 1, marginRight: 8 },
  grantEmail: { fontSize: 12, color: '#6b7280' },
  removeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fca5a5',
    backgroundColor: '#fef2f2',
  },
  removeBtnText: { fontSize: 12, fontWeight: '600', color: '#dc2626' },
  addLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 12,
    marginBottom: 6,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#f9fafb',
  },
  searchResultRow: {
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f3f4f6',
  },
  searchResultName: { fontSize: 14, fontWeight: '500', color: '#111827' },
  searchResultSub: { fontSize: 12, color: '#6b7280', marginTop: 1 },
  spinner: { paddingVertical: 8 },
});
