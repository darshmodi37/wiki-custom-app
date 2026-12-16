import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RichTextEditor } from '@/components/RichTextEditor';
import { useCreatePage, usePage, useUpdatePage } from '@/hooks/usePages';

interface Props {
  folderId: string;
  pageId?: string;
  onSaved: () => void;
  onCancel: () => void;
}

export function PageEditorScreen({ folderId, pageId, onSaved, onCancel }: Props) {
  const isEditing = !!pageId;

  const { data: existingPage, isLoading: pageLoading } = usePage(pageId ?? '');
  const createPage = useCreatePage();
  const updatePage = useUpdatePage(pageId ?? '');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hydrated, setHydrated] = useState(!isEditing);

  useEffect(() => {
    if (existingPage && !hydrated) {
      setTitle(existingPage.title);
      setContent(existingPage.content ?? '');
      setHydrated(true);
    }
  }, [existingPage, hydrated]);

  const isSaving = createPage.isPending || updatePage.isPending;

  function handleSave() {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('Title required', 'Please enter a title before saving.');
      return;
    }

    if (isEditing) {
      updatePage.mutate(
        { title: trimmedTitle, content },
        {
          onSuccess: () => onSaved(),
          onError: (err) => Alert.alert('Save failed', err.message),
        }
      );
    } else {
      createPage.mutate(
        { title: trimmedTitle, folderId, content },
        {
          onSuccess: () => onSaved(),
          onError: (err) => Alert.alert('Save failed', err.message),
        }
      );
    }
  }

  if (isEditing && pageLoading) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <ActivityIndicator size="large" color="#6366f1" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.headerBtn}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditing ? 'Edit page' : 'New page'}</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSaving}
          style={[styles.headerBtn, styles.saveBtn, isSaving && styles.saveBtnDisabled]}
        >
          {isSaving
            ? <ActivityIndicator size="small" color="#fff" />
            : <Text style={styles.saveText}>Save</Text>}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.body}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TextInput
          style={styles.titleInput}
          placeholder="Page title"
          placeholderTextColor="#9ca3af"
          value={title}
          onChangeText={setTitle}
          returnKeyType="next"
          autoFocus={!isEditing}
        />

        {hydrated && (
          <RichTextEditor value={content} onChange={setContent} />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  headerBtn: { minWidth: 60 },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  cancelText: { color: '#6b7280', fontSize: 15 },
  saveBtn: { backgroundColor: '#6366f1', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, alignItems: 'center', minWidth: 60 },
  saveBtnDisabled: { opacity: 0.5 },
  saveText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  body: { flex: 1 },
  titleInput: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f3f4f6',
  },
});
