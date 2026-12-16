import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AttachmentsSection } from '@/components/AttachmentsSection';

// Demo page ID — replace with a real page ID from the backend.
const DEMO_PAGE_ID = '00000000-0000-0000-0000-000000000001';

export function PageViewScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>Page Title</Text>
          <Text style={styles.meta}>Demo page — attachments feature (US-001)</Text>
        </View>
        <AttachmentsSection pageId={DEMO_PAGE_ID} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  scroll: { paddingBottom: 40 },
  header: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '700', color: '#111' },
  meta: { fontSize: 13, color: '#888', marginTop: 4 },
});
