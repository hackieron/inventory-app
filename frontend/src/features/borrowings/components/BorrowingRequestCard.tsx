import { View } from 'react-native';

import ItemThumb from '@/components/items/ItemThumb';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { radius } from '@/constants/theme';
import { themed } from '@/hooks/use-palette';
import type { BorrowingRequest } from '@/types/borrowing';
import { pickedDay, shortDate } from '@/utils/dates';
import { nounFor } from '@/utils/item-object';
import { firstName } from '@/utils/loan';

type Props = { request: BorrowingRequest; busy?: 'approve' | 'reject' | null; onAnswer: (action: 'approve' | 'reject') => void };

/** Someone asks for one of your things. */
export default function BorrowingRequestCard({ request, busy, onAnswer }: Props) {
  const styles = useStyles();
  const { item } = request;
  const noun = nounFor(item);
  const name = item?.name ?? 'an item';
  const until = pickedDay(request.expected_return_at);

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <ItemThumb item={item} size={84} bare />
        <View style={styles.copy}>
          <Text style={styles.title}>{firstName(request.requester?.name)} wants {noun ? `your ${noun}` : `“${name}”`}</Text>
          <Text style={styles.when}>{until ? `Now until ${shortDate(until)}` : 'No return date'}</Text>
          {!!request.notes && <Text style={styles.note} numberOfLines={4}>“{request.notes}”</Text>}
        </View>
      </View>
      <View style={styles.actions}>
        <Button label="Lend it" accessibilityLabel={`Lend ${name}`} small busy={busy === 'approve'} disabled={!!busy} onPress={() => onAnswer('approve')} style={styles.action} />
        <Button label="Decline" accessibilityLabel={`Decline the request for ${name}`} kind="quiet" small busy={busy === 'reject'} disabled={!!busy} onPress={() => onAnswer('reject')} style={styles.action} />
      </View>
    </View>
  );
}

const useStyles = themed((colors) => ({
  card: { padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  title: { fontSize: 16, lineHeight: 21, fontWeight: '600' },
  when: { color: colors.textMuted, fontSize: 14 },
  note: { fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  action: { flex: 1 },
}));
