import React from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDeletePage, usePages } from '@/hooks/usePages';
import type { Page } from '@/types/api';

interface Props {
  folderId: string;
  folderName?: string;
  onCreatePage: () => void;
  onEditPage: (page: Page) => void;
  onViewPage: (page: Page) => void;
}

const STATUS_COLOR: Record<string, string> = {
  Draft: '#f59e0b',
  Review: '#3b82f6',
  Published: '#10b981',
};

export function PageListScreen({ folderId, folderName, onCreatePage, onEditPage, onViewPage }: Props) {
  const { data: pages = [], isLoading, isError, refetch } = usePages(folderId);
  const deletePage = useDeletePage();

  function handleDelete(page: Page) {
    Alert.alert('Delete page', `Delete "${page.title}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          deletePage.mutate(
            { pageId: page.id, folderId },
            { onError: (err) => Alert.alert('Delete failed', err.message) }
          ),
      },
    ]);
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <ActivityIndicator size="large" color="#6366f1" />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <Text style={styles.errorText}>Failed to load pages.</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <Text style={styles.heading} numberOfLines={1}>
          {folderName ?? 'Pages'}
        </Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={onCreatePage}
          accessibilityLabel="New page"
        >
          <Text style={styles.addBtnText}>+ New page</Text>
        </TouchableOpacity>
      </View>

      {pages.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No pages yet</Text>
          <Text style={styles.emptyBody}>Tap "+ New page" to create the first page in this folder.</Text>
        </View>
      ) : (
        <FlatList
          data={pages}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.row}
              onPress={() => onViewPage(item)}
              onLongPress={() => handleDelete(item)}
              accessibilityLabel={`Page: ${item.title}`}
              accessibilityHint="Tap to view, long-press to delete"
            >
              <View style={styles.rowContent}>
                <Text style={styles.pageTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.pageMeta}>
                  {new Date(item.updatedAt).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.rowActions}>
                <View style={[styles.badge, { backgroundColor: STATUS_COLOR[item.status] ?? '#9ca3af' }]}>
                  <Text style={styles.badgeText}>{item.status}</Text>
                </View>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => onEditPage(item)}
                  accessibilityLabel={`Edit ${item.title}`}
                >
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  heading: { fontSize: 20, fontWeight: '700', color: '#111827', flex: 1, marginRight: 12 },
  addBtn: { backgroundColor: '#6366f1', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  list: { paddingBottom: 24 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 8, textAlign: 'center' },
  emptyBody: { fontSize: 14, color: '#9ca3af', textAlign: 'center', lineHeight: 20 },
  errorText: { fontSize: 15, color: '#ef4444', marginBottom: 12 },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#6366f1' },
  retryText: { color: '#6366f1', fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f3f4f6',
  },
  rowContent: { flex: 1, marginRight: 12 },
  pageTitle: { fontSize: 15, fontWeight: '500', color: '#111827', marginBottom: 2 },
  pageMeta: { fontSize: 12, color: '#9ca3af' },
  rowActions: { alignItems: 'flex-end', gap: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  editBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: '#6366f1' },
  editBtnText: { color: '#6366f1', fontSize: 13, fontWeight: '500' },
});
