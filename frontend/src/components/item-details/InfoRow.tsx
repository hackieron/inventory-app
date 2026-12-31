import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { themed } from '@/hooks/use-palette';

/** One fact about an item. */
export function InfoRow({ label, value, children }: { label: string; value?: string; children?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {children ?? <Text style={styles.value} numberOfLines={2}>{value}</Text>}
    </View>
  );
}

const useStyles = themed((colors) => ({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, minHeight: 46, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border },
  label: { color: colors.textMuted, fontSize: 15 },
  value: { flexShrink: 1, fontSize: 15, fontWeight: '600', textAlign: 'right' },
}));
