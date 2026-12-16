import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Role } from '@/types/api';

const ROLES: Role[] = ['Admin', 'Editor', 'GroupAdmin', 'Reader'];

const ROLE_LABELS: Record<Role, string> = {
  Admin: 'Admin',
  Editor: 'Editor',
  GroupAdmin: 'Group Admin',
  Reader: 'Reader',
};

interface Props {
  value: Role;
  onChange: (role: Role) => void;
  disabled?: boolean;
}

export function RolePicker({ value, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={[styles.badge, disabled && styles.badgeDisabled]}
        onPress={() => !disabled && setOpen(true)}
        disabled={disabled}
        accessibilityLabel={`Role: ${ROLE_LABELS[value]}. Tap to change.`}
      >
        <Text style={styles.badgeText}>{ROLE_LABELS[value]}</Text>
        {!disabled && <Text style={styles.chevron}>▾</Text>}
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
            <Text style={styles.sheetTitle}>Change role</Text>
            {ROLES.map((r) => (
              <TouchableOpacity
                key={r}
                style={[styles.option, r === value && styles.optionSelected]}
                onPress={() => { onChange(r); setOpen(false); }}
              >
                <Text style={[styles.optionText, r === value && styles.optionTextSelected]}>
                  {ROLE_LABELS[r]}
                </Text>
                {r === value && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            ))}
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
    backgroundColor: '#ede9fe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeDisabled: { backgroundColor: '#f3f4f6' },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#6366f1' },
  chevron: { fontSize: 10, color: '#6366f1' },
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
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  optionSelected: { backgroundColor: '#f5f3ff' },
  optionText: { fontSize: 16, color: '#111827' },
  optionTextSelected: { color: '#6366f1', fontWeight: '600' },
  check: { fontSize: 16, color: '#6366f1' },
});
