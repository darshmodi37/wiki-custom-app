import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Visibility } from '@/types/api';

const VISIBILITIES: Visibility[] = ['Private', 'Internal', 'UserGroup'];

const VISIBILITY_LABELS: Record<Visibility, string> = {
  Private: 'Private',
  Internal: 'Internal',
  UserGroup: 'Group Access',
};

const VISIBILITY_COLORS: Record<Visibility, { bg: string; text: string }> = {
  Private: { bg: '#fee2e2', text: '#dc2626' },
  Internal: { bg: '#fef9c3', text: '#854d0e' },
  UserGroup: { bg: '#dcfce7', text: '#166534' },
};

interface Props {
  value: Visibility;
  onChange: (v: Visibility) => void;
  disabled?: boolean;
}

export function VisibilityPicker({ value, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const colors = VISIBILITY_COLORS[value];

  return (
    <>
      <TouchableOpacity
        style={[styles.badge, { backgroundColor: colors.bg }, disabled && styles.badgeDisabled]}
        onPress={() => !disabled && setOpen(true)}
        disabled={disabled}
        accessibilityLabel={`Visibility: ${VISIBILITY_LABELS[value]}. Tap to change.`}
      >
        <Text style={[styles.badgeText, { color: colors.text }]}>
          {VISIBILITY_LABELS[value]}
        </Text>
        {!disabled && <Text style={[styles.chevron, { color: colors.text }]}>▾</Text>}
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Change visibility</Text>
            {VISIBILITIES.map((v) => {
              const c = VISIBILITY_COLORS[v];
              return (
                <TouchableOpacity
                  key={v}
                  style={[styles.option, v === value && styles.optionSelected]}
                  onPress={() => { onChange(v); setOpen(false); }}
                >
                  <View style={[styles.dot, { backgroundColor: c.text }]} />
                  <Text
                    style={[
                      styles.optionText,
                      v === value && styles.optionTextSelected,
                    ]}
                  >
                    {VISIBILITY_LABELS[v]}
                  </Text>
                  {v === value && <Text style={styles.check}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeDisabled: { opacity: 0.6 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  chevron: { fontSize: 10 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  sheetTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  optionSelected: { backgroundColor: '#f5f3ff' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  optionText: { flex: 1, fontSize: 16, color: '#111827' },
  optionTextSelected: { color: '#6366f1', fontWeight: '600' },
  check: { fontSize: 16, color: '#6366f1' },
});
