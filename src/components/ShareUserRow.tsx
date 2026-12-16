import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { PageShare } from '@/types/api';
import { useUpsertShare } from '@/hooks/usePageShares';

interface Props {
  share: PageShare;
  pageId: string;
  onRevoke: (userId: string) => void;
  isRevoking: boolean;
}

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export function ShareUserRow({ share, pageId, onRevoke, isRevoking }: Props) {
  const upsert = useUpsertShare(pageId);
  const isToggling = upsert.isPending;

  function toggleLevel() {
    const next = share.accessLevel === 'Edit' ? 'View' : 'Edit';
    upsert.mutate({ userId: share.userId, accessLevel: next });
  }

  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials(share.userName || share.userEmail)}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {share.userName || share.userEmail}
        </Text>
        <Text style={styles.email} numberOfLines={1}>
          {share.userEmail}
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.badge, share.accessLevel === 'Edit' ? styles.badgeEdit : styles.badgeView]}
        onPress={toggleLevel}
        disabled={isToggling}
        accessibilityLabel={`Change access level for ${share.userName || share.userEmail}, currently ${share.accessLevel}`}
        accessibilityRole="button"
      >
        {isToggling ? (
          <ActivityIndicator size="small" color="#374151" style={styles.badgeSpinner} />
        ) : (
          <Text style={styles.badgeText}>{share.accessLevel.toUpperCase()}</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.removeBtn}
        onPress={() => onRevoke(share.userId)}
        disabled={isRevoking}
        accessibilityLabel={`Remove ${share.userName || share.userEmail}`}
      >
        <Text style={styles.removeBtnText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  email: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginRight: 10,
    minWidth: 44,
    alignItems: 'center',
  },
  badgeSpinner: {
    height: 16,
  },
  badgeView: {
    backgroundColor: '#dbeafe',
  },
  badgeEdit: {
    backgroundColor: '#dcfce7',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
  },
  removeBtn: {
    padding: 6,
  },
  removeBtnText: {
    fontSize: 14,
    color: '#9ca3af',
  },
});
