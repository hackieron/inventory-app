import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { radius } from '@/constants/theme';
import { themed } from '@/hooks/use-palette';
import { WEEKDAYS, addDays, daysBetween, startOfDay } from '@/utils/dates';

const DAYS = 8;
/** Today sits in the fifth of eight columns: four days back, three ahead. */
const BEFORE = 4;
const MOST = 4;

export type StripLoan = {
  key: string;
  label: string;
  start: Date;
  /** Null when no return date was agreed. */
  end: Date | null;
  kind: 'lent' | 'borrowed' | 'asked';
  onPress?: () => void;
};

/** Eight days with a bar for everything that is out, comes in, or is asked for. */
export default function LoanStrip({ loans }: { loans: StripLoan[] }) {
  const styles = useStyles();
  const bars = useBars();
  const inks = useInside();
  const today = startOfDay(new Date());
  const first = addDays(today, -BEFORE);
  const clamp = (value: number) => Math.max(0, Math.min(DAYS - 1, value));
  const share = (days: number) => `${(days / DAYS) * 100}%` as const;
  const more = loans.length - MOST;

  return (
    <View style={styles.card}>
      <View style={styles.days}>
        {Array.from({ length: DAYS }, (_, index) => {
          const day = addDays(first, index);
          const now = index === BEFORE;
          return (
            <View key={index} style={styles.day} accessible accessibilityLabel={`${WEEKDAYS[day.getDay()]} ${day.getDate()}${now ? ', today' : ''}`}>
              <Text style={[styles.weekday, now && styles.now]}>{WEEKDAYS[day.getDay()]}</Text>
              <Text style={[styles.number, now && styles.now]}>{day.getDate()}</Text>
            </View>
          );
        })}
      </View>
      {loans.slice(0, MOST).map((loan) => {
        const late = loan.kind !== 'asked' && !!loan.end && loan.end < today;
        const from = clamp(daysBetween(first, loan.start));
        // A late one runs on to today: it is still out.
        const to = Math.max(from, late ? BEFORE : loan.end ? clamp(daysBetween(first, loan.end)) : DAYS - 1);
        const span = to - from + 1;
        // A short bar cannot hold its words, so they go beside it, on the side with room.
        const inside = span >= 4;
        const after = DAYS - to - 1;
        const label = late ? `${loan.label}, late` : loan.label;
        const text = (
          <Text numberOfLines={1} style={[styles.label, inside ? inks[late ? 'late' : loan.kind] : styles.beside]}>{label}</Text>
        );
        return (
          <Pressable key={loan.key} disabled={!loan.onPress} onPress={loan.onPress} accessibilityRole={loan.onPress ? 'button' : undefined} accessibilityLabel={label} style={styles.line}>
            {!inside && after < from && <View style={[styles.gap, { left: 0, width: share(from) }]}>{text}</View>}
            <View style={[styles.bar, { left: share(from), width: share(span) }, bars[late ? 'late' : loan.kind]]}>{inside && text}</View>
            {!inside && after >= from && <View style={[styles.gap, { left: share(from + span), width: share(after) }]}>{text}</View>}
          </Pressable>
        );
      })}
      {more > 0 && <Text style={styles.more}>And {more} more</Text>}
      {loans.length === 0 && <Text style={styles.more}>Nothing is lent or borrowed right now.</Text>}
    </View>
  );
}

const useStyles = themed((colors) => ({
  card: { paddingVertical: 16, paddingHorizontal: 12, borderRadius: radius.lg, backgroundColor: colors.surface },
  days: { flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: 3 },
  weekday: { color: colors.textMuted, fontSize: 12 },
  number: { fontSize: 15, fontWeight: '600' },
  now: { color: colors.accent },
  line: { height: 36, marginTop: 8 },
  gap: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 8 },
  bar: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 10, borderRadius: radius.sm, overflow: 'hidden' },
  label: { fontSize: 13, fontWeight: '600' },
  beside: { color: colors.text },
  more: { color: colors.textMuted, fontSize: 14, textAlign: 'center', marginTop: 14 },
}));

const useBars = themed((colors) => ({
  lent: { backgroundColor: colors.loan },
  borrowed: { backgroundColor: colors.track },
  asked: { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.accent },
  late: { backgroundColor: colors.danger },
}));

const useInside = themed((colors) => ({
  lent: { color: colors.onLoan },
  borrowed: { color: colors.text },
  asked: { color: colors.accent },
  late: { color: colors.onDanger },
}));
