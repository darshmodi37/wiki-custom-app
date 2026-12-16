// Screen for managing per-user shares on a single page.
// Shares here are independent of the page's visibility setting — they grant
// specific users view or edit access regardless of folder/page-level rules.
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
import { usePageShares, useRevokeShare } from '@/hooks/usePageShares';
import { ShareUserRow } from '@/components/ShareUserRow';
import { AddShareModal } from '@/components/AddShareModal';

interface Props {
  pageId: string;
  pageTitle?: string;
}

export function PageShareScreen({ pageId, pageTitle }: Props) {
  const [addModalOpen, setAddModalOpen] = useState(false);

  const { data: shares = [], isLoading, isError, refetch } = usePageShares(pageId);
  const revoke = useRevokeShare(pageId);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>Failed to load shares.</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.heading}>Sharing</Text>
          {pageTitle && <Text style={styles.subheading} numberOfLines={1}>{pageTitle}</Text>}
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setAddModalOpen(true)}
          accessibilityLabel="Share with someone"
        >
          <Text style={styles.addBtnText}>+ Share</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.draftBanner}>
        <Text style={styles.draftBannerText}>
          Users with View access cannot see this page while it is in Draft.
        </Text>
      </View>

      {shares.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Not shared with anyone</Text>
          <Text style={styles.emptyBody}>
            Tap "+ Share" to give specific users access to this page, independent of its visibility settings.
          </Text>
        </View>
      ) : (
        <FlatList
          data={shares}
          keyExtractor={(s) => s.userId}
          renderItem={({ item }) => (
            <ShareUserRow
              share={item}
              pageId={pageId}
              onRevoke={(userId) => revoke.mutate(userId)}
              isRevoking={revoke.isPending}
            />
          )}
          contentContainerStyle={styles.list}
        />
      )}

      <AddShareModal
        pageId={pageId}
        visible={addModalOpen}
        onClose={() => setAddModalOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  subheading: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
    maxWidth: 220,
  },
  addBtn: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  draftBanner: {
    backgroundColor: '#fffbeb',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#fde68a',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  draftBannerText: {
    fontSize: 12,
    color: '#92400e',
    lineHeight: 17,
  },
  list: {
    paddingBottom: 24,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 20,
  },
  errorText: {
    fontSize: 15,
    color: '#ef4444',
    marginBottom: 12,
  },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6366f1',
  },
  retryText: {
    color: '#6366f1',
    fontWeight: '600',
  },
});
