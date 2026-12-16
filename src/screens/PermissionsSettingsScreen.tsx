// Permissions settings screen for Admins and Group Admins.
// Three tabs: Users (role management), Folders (visibility + grants), Groups (read-only list).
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
import { FolderGrantsSheet } from '@/components/FolderGrantsSheet';
import { FolderPermissionRow } from '@/components/FolderPermissionRow';
import { UserRoleRow } from '@/components/UserRoleRow';
import { useFolders, useUpdateFolderVisibility } from '@/hooks/useFolders';
import { useGroups } from '@/hooks/useGroups';
import { useUpdateUserRole, useUsers } from '@/hooks/useUsers';
import type { Folder, Role, Visibility } from '@/types/api';

type Tab = 'users' | 'folders' | 'groups';

interface Props {
  isAdmin?: boolean;
}

export function PermissionsSettingsScreen({ isAdmin = false }: Props) {
  const tabs: Tab[] = isAdmin ? ['users', 'folders', 'groups'] : ['folders', 'groups'];
  const [activeTab, setActiveTab] = useState<Tab>(isAdmin ? 'users' : 'folders');
  const [grantsFolder, setGrantsFolder] = useState<Folder | null>(null);

  const users = useUsers();
  const updateRole = useUpdateUserRole();

  const folders = useFolders();
  const updateVisibility = useUpdateFolderVisibility();

  const groups = useGroups();

  function handleRoleChange(userId: string, role: Role) {
    updateRole.mutate({ userId, role });
  }

  function handleVisibilityChange(folderId: string, visibility: Visibility) {
    updateVisibility.mutate({ folderId, visibility });
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Roles & Permissions</Text>
      </View>

      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === tab }}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'users' && (
        users.isLoading ? (
          <ActivityIndicator style={styles.centered} color="#6366f1" size="large" />
        ) : users.isError ? (
          <View style={styles.centered}>
            <Text style={styles.errorText}>Failed to load users.</Text>
            <TouchableOpacity onPress={() => users.refetch()}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={users.data ?? []}
            keyExtractor={(u) => u.id}
            renderItem={({ item }) => (
              <UserRoleRow
                user={item}
                isAdmin={isAdmin}
                onRoleChange={handleRoleChange}
                isUpdating={updateRole.isPending}
              />
            )}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.empty}>No users found.</Text>
            }
          />
        )
      )}

      {activeTab === 'folders' && (
        folders.isLoading ? (
          <ActivityIndicator style={styles.centered} color="#6366f1" size="large" />
        ) : folders.isError ? (
          <View style={styles.centered}>
            <Text style={styles.errorText}>Failed to load folders.</Text>
            <TouchableOpacity onPress={() => folders.refetch()}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={folders.data ?? []}
            keyExtractor={(f) => f.id}
            renderItem={({ item }) => (
              <FolderPermissionRow
                folder={item}
                onVisibilityChange={handleVisibilityChange}
                onManageGrants={setGrantsFolder}
                isUpdating={updateVisibility.isPending}
              />
            )}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.empty}>No folders found.</Text>
            }
          />
        )
      )}

      {activeTab === 'groups' && (
        groups.isLoading ? (
          <ActivityIndicator style={styles.centered} color="#6366f1" size="large" />
        ) : groups.isError ? (
          <View style={styles.centered}>
            <Text style={styles.errorText}>Failed to load groups.</Text>
            <TouchableOpacity onPress={() => groups.refetch()}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={groups.data ?? []}
            keyExtractor={(g) => g.id}
            renderItem={({ item }) => (
              <View style={styles.groupRow}>
                <View style={styles.groupAvatar}>
                  <Text style={styles.groupAvatarText}>
                    {item.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.groupInfo}>
                  <Text style={styles.groupName}>{item.name}</Text>
                  <Text style={styles.groupMeta}>
                    {item.memberCount} member{item.memberCount !== 1 ? 's' : ''}
                  </Text>
                </View>
              </View>
            )}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.empty}>No groups found.</Text>
            }
          />
        )
      )}

      <FolderGrantsSheet
        folder={grantsFolder}
        onClose={() => setGrantsFolder(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  heading: { fontSize: 20, fontWeight: '700', color: '#111827' },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#6366f1',
  },
  tabText: { fontSize: 14, fontWeight: '500', color: '#6b7280' },
  tabTextActive: { color: '#6366f1', fontWeight: '700' },
  list: { paddingBottom: 24 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  errorText: { fontSize: 15, color: '#ef4444', marginBottom: 8 },
  retryText: { color: '#6366f1', fontWeight: '600' },
  empty: {
    textAlign: 'center',
    color: '#9ca3af',
    paddingVertical: 24,
    fontSize: 14,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  groupAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  groupAvatarText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  groupInfo: { flex: 1 },
  groupName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  groupMeta: { fontSize: 12, color: '#6b7280', marginTop: 1 },
});
