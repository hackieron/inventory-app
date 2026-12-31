import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { radius } from '@/constants/theme';
import { themed, useColors } from '@/hooks/use-palette';

export type MapCoordinates = { latitude: number; longitude: number };

export type LocationMapPickerProps = {
  value: MapCoordinates | null;
  onChange: (coordinates: MapCoordinates) => void;
  onAddressChange: (address: string) => void;
};

export function MapPin() {
  const colors = useColors();
  const styles = useStyles();
  return <View style={styles.pin}><Icon name="pin" size={20} color={colors.onPrimary} /></View>;
}

/** The map with its label and the "where I am" button, the same on phone and web. */
export function MapFrame({ pinned, busy, problem, onLocate, children }: { pinned: boolean; busy: boolean; problem: string; onLocate: () => void; children: ReactNode }) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>On the map<Text style={styles.optional}>, optional</Text></Text>
      <View style={styles.frame}>{children}</View>
      <Text style={[styles.hint, !!problem && { color: colors.danger }]}>{problem || (pinned ? 'Tap somewhere else to move the pin.' : 'Tap the map to drop a pin.')}</Text>
      <Button label="Use where I am" icon="locate" kind="quiet" small busy={busy} onPress={onLocate} />
    </View>
  );
}

const useStyles = themed((colors) => ({
  field: { gap: 8 },
  label: { fontSize: 14, fontWeight: '600' },
  optional: { color: colors.textMuted, fontWeight: '400' },
  frame: { height: 190, overflow: 'hidden', borderRadius: radius.md, backgroundColor: colors.surface },
  hint: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  pin: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderWidth: 2, borderColor: colors.onPrimary },
}));
