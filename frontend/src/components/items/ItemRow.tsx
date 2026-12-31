import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { themed, useColors } from '@/hooks/use-palette';
import ItemThumb from './ItemThumb';

export type Tone = 'quiet' | 'accent' | 'late';

export function useTones(): Record<Tone, string> {
  const colors = useColors();
  return { quiet: colors.textMuted, accent: colors.accent, late: colors.danger };
}

type RowProps = {
  lead: ReactNode;
  title: string;
  text: string;
  tone?: Tone;
  onPress?: () => void;
  /** In place of the arrow. */
  end?: ReactNode;
  accessibilityLabel?: string;
};

/** The one list row of the app: a tile, a name, a line about it. */
export function Row({ lead, title, text, tone = 'quiet', onPress, end, accessibilityLabel }: RowProps) {
  const colors = useColors();
  const styles = useStyles();
  const tones = useTones();
  const content = (
    <>
      {lead}
      <View style={styles.copy}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={[styles.text, { color: tones[tone] }]} numberOfLines={1}>{text}</Text>
      </View>
      {end ?? (onPress && <Icon name="chevron" size={20} color={colors.textMuted} />)}
    </>
  );
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? `${title}. ${text}`} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

type ItemRowProps = Omit<RowProps, 'lead' | 'title'> & { item: Parameters<typeof ItemThumb>[0]['item'] };

export default function ItemRow({ item, ...row }: ItemRowProps) {
  return <Row {...row} title={item?.name ?? 'Removed item'} lead={<ItemThumb item={item} />} />;
}

const useStyles = themed((colors) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 80, paddingVertical: 8, paddingLeft: 8, paddingRight: 14, borderRadius: 16, backgroundColor: colors.surface },
  pressed: { backgroundColor: colors.pressed },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontSize: 15, fontWeight: '600' },
  text: { fontSize: 14 },
}));
