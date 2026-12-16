import React from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { AttachmentsSection } from '@/components/AttachmentsSection';
import { usePage } from '@/hooks/usePages';

const STATUS_COLOR: Record<string, string> = {
  Draft: '#f59e0b',
  Review: '#3b82f6',
  Published: '#10b981',
};

interface Props {
  pageId: string;
  onEdit: () => void;
  onBack: () => void;
}

export function PageViewScreen({ pageId, onEdit, onBack }: Props) {
  const { data: page, isLoading, isError, refetch } = usePage(pageId);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </SafeAreaView>
    );
  }

  if (isError || !page) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>Failed to load page.</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const contentHtml = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>
  body { font-family: -apple-system, sans-serif; font-size: 16px; color: #111; padding: 0 16px 24px; }
  h1 { font-size: 1.75em; font-weight: 700; margin: 16px 0 8px; }
  h2 { font-size: 1.4em; font-weight: 600; margin: 14px 0 6px; }
  h3 { font-size: 1.15em; font-weight: 600; margin: 12px 0 4px; }
  p { margin-bottom: 8px; line-height: 1.6; }
  pre { background: #1e1e1e; color: #d4d4d4; padding: 12px; border-radius: 6px; margin-bottom: 8px; overflow-x: auto; }
  code { font-family: monospace; }
  a { color: #6366f1; text-decoration: underline; }
  strong { font-weight: 700; }
  em { font-style: italic; }
  ul, ol { padding-left: 24px; margin-bottom: 8px; }
<\/style>
<\/head>
<body>${page.content ?? ''}<\/body>
<\/html>`;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onEdit} style={styles.editBtn}>
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{page.title}</Text>
          <View style={[styles.badge, { backgroundColor: STATUS_COLOR[page.status] ?? '#9ca3af' }]}>
            <Text style={styles.badgeText}>{page.status}</Text>
          </View>
        </View>

        <View style={styles.contentArea}>
          <WebView
            source={{ html: contentHtml }}
            scrollEnabled={false}
            style={styles.webView}
            originWhitelist={['*']}
            javaScriptEnabled={false}
          />
        </View>

        {/* TODO: replace canUpload={true} with role check from auth context (US-auth) */}
        <AttachmentsSection pageId={pageId} canUpload={true} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  backBtn: { minWidth: 60 },
  backText: { color: '#6366f1', fontSize: 16 },
  editBtn: { paddingHorizontal: 14, paddingVertical: 6, backgroundColor: '#6366f1', borderRadius: 8 },
  editText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  scroll: { paddingBottom: 40 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
    gap: 10,
  },
  title: { flex: 1, fontSize: 22, fontWeight: '700', color: '#111' },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  contentArea: { height: 400, marginHorizontal: 0 },
  webView: { flex: 1, backgroundColor: 'transparent' },
  errorText: { fontSize: 15, color: '#ef4444', marginBottom: 12 },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#6366f1' },
  retryText: { color: '#6366f1', fontWeight: '600' },
});
