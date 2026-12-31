import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { radius } from '@/constants/theme';
import { themed, useColors } from '@/hooks/use-palette';
import type { Borrowing } from '@/types/item';
import { shortDate } from '@/utils/dates';
import { count, loanState } from '@/utils/loan';

/** Up to two weeks a loan is drawn day by day; a longer one is a single bar. */
const MOST_BLOCKS = 14;

/** Who has it, when it comes back, and how far along the loan is. */
export function CurrentBorrowingCard({ borrowing }: { borrowing: Borrowing }) {
  const colors = useColors();
  const styles = useStyles();
  const { due, day, total, late } = loanState(borrowing);
  const ink = late ? colors.danger : colors.accent;
  const color = late ? colors.danger : colors.loan;
  const done = total ? Math.min(day, total) : 0;

  let progress = day === 0 ? 'Lent today' : `Lent ${count(day, 'day')} ago`;
  if (total && late) progress = `${count(late, 'day')} late`;
  else if (total && day > 0) progress = `Day ${day} of ${total}`;

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.who} numberOfLines={1}>With {borrowing.contact?.name ?? 'someone'}</Text>
        <Text style={[styles.when, { color: due ? ink : colors.textMuted }]}>{due ? `${late ? 'Was due' : 'Back'} ${shortDate(due)}` : 'No return date'}</Text>
      </View>
      {!!total && (
        <View style={styles.bar} aria-hidden>
          {total <= MOST_BLOCKS
            ? Array.from({ length: total }, (_, index) => <View key={index} style={[styles.block, index < done && { backgroundColor: color }]} />)
            : <View style={styles.block}><View style={[styles.block, { flex: undefined, width: `${(done / total) * 100}%`, backgroundColor: color }]} /></View>}
        </View>
      )}
      <Text style={styles.progress}>{progress}</Text>
      {!!borrowing.notes && <Text style={styles.note}>“{borrowing.notes}”</Text>}
    </View>
  );
}

const useStyles = themed((colors) => ({
  card: { padding: 16, borderRadius: radius.lg, backgroundColor: colors.surface },
  top: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  who: { flexShrink: 1, fontSize: 16, fontWeight: '600' },
  when: { fontSize: 14 },
  bar: { flexDirection: 'row', gap: 5, marginTop: 14 },
  block: { flex: 1, height: 10, borderRadius: 3, backgroundColor: colors.track },
  progress: { color: colors.textMuted, fontSize: 13, marginTop: 8 },
  note: { fontSize: 14, lineHeight: 20, marginTop: 8 },
}));
