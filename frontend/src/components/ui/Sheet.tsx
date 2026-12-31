import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLUMN_WIDTH, spacing } from '@/constants/theme';
import { themed } from '@/hooks/use-palette';
import { IconButton } from './Button';
import { Text } from './Text';

/** A panel from the foot of the screen, over a dimmed page. */
export default function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  return (
    <Modal visible={open} transparent animationType={still ? 'none' : 'slide'} onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.scrim} onPress={onClose} accessible={false} tabIndex={-1} />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header" numberOfLines={2}>{title}</Text>
            <IconButton icon="close" label="Close" onPress={onClose} style={styles.close} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.body, { paddingBottom: Math.max(insets.bottom, spacing.md) + 8 }]}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = themed((colors) => ({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  sheet: { width: '100%', maxWidth: COLUMN_WIDTH, maxHeight: '92%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderBottomWidth: 0, borderColor: colors.border, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 16, paddingHorizontal: spacing.screen },
  title: { flex: 1, fontSize: 20, lineHeight: 27, fontWeight: '700' },
  close: { backgroundColor: colors.surface },
  body: { gap: 18, paddingHorizontal: spacing.screen, paddingTop: 16 },
}));
