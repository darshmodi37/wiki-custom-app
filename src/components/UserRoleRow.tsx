import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RolePicker } from './RolePicker';
import type { AppUser, Role } from '@/types/api';

interface Props {
  user: AppUser;
  isAdmin: boolean;
  onRoleChange: (userId: string, role: Role) => void;
  isUpdating: boolean;
}

export function UserRoleRow({ user, isAdmin, onRoleChange, isUpdating }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{user.name}</Text>
        <Text style={styles.email} numberOfLines={1}>{user.email}</Text>
      </View>
      <RolePicker
        value={user.role as Role}
        onChange={(role) => onRoleChange(user.id, role)}
        disabled={!isAdmin || isUpdating}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  info: { flex: 1, minWidth: 0, marginRight: 8 },
  name: { fontSize: 14, fontWeight: '600', color: '#111827' },
  email: { fontSize: 12, color: '#6b7280', marginTop: 1 },
});
