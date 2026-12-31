import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { themed } from '@/hooks/use-palette';
import type { ItemHistory as History } from '@/types/item';
import { dayOf, pickedDay, shortDate } from '@/utils/dates';

const FIRST = 4;

/** The server's words ("Serial number: A -> B", raw dates) in plain ones. */
function describe(history: History): { title: string; lines: string[] } {
  const who = history.contact?.name;
  switch (history.action) {
    case 'borrowed':
      return { title: who ? `Lent to ${who}` : 'Lent out', lines: [] };
    case 'returned':
      return { title: who ? `Back from ${who}` : 'Returned', lines: [] };
    default: {
      const lines = (history.description ?? '').split('\n').filter(Boolean).map((line) => line
        .replace(/\d{4}-\d{2}-\d{2}(?:[T ][\d:.]+Z?)?/g, (date) => { const day = pickedDay(date); return day ? shortDate(day, true) : date; })
        .replace(/^(.+?): (.*) -> (.*)$/, '$1: from $2 to $3'));
      return { title: history.action === 'updated' ? 'Edited' : history.action.charAt(0).toUpperCase() + history.action.slice(1), lines };
    }
  }
}

export function ItemHistory({ histories }: { histories?: History[] | null }) {
  const styles = useStyles();
  const [all, setAll] = useState(false);
  if (!histories?.length) return null;
  const shown = all ? histories : histories.slice(0, FIRST);

  return (
    <View>
      <SectionHeader title="History" />
      {shown.map((history, index) => {
        const { title, lines } = describe(history);
        const day = dayOf(history.created_at);
        return (
          <View key={history.id} style={styles.entry}>
            <View style={styles.rail}>
              <View style={[styles.dot, index === 0 && styles.dotNow]} />
              {index < shown.length - 1 && <View style={styles.line} />}
            </View>
            <View style={styles.copy}>
              <View style={styles.top}>
                <Text style={styles.title} numberOfLines={1}>{title}</Text>
                {day && <Text style={styles.date}>{shortDate(day)}</Text>}
              </View>
              {lines.map((line) => <Text key={line} style={styles.text} numberOfLines={3}>{line}</Text>)}
            </View>
          </View>
        );
      })}
      {histories.length > FIRST && !all && <Button label="Show all" kind="quiet" small onPress={() => setAll(true)} />}
    </View>
  );
}

const useStyles = themed((colors) => ({
  entry: { flexDirection: 'row', gap: 14 },
  rail: { width: 10, alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 5, backgroundColor: colors.track },
  dotNow: { backgroundColor: colors.loan },
  line: { flex: 1, width: 2, marginTop: 5, backgroundColor: colors.border },
  copy: { flex: 1, minWidth: 0, gap: 4, paddingBottom: 18 },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  title: { flexShrink: 1, fontSize: 15, fontWeight: '600' },
  date: { color: colors.textMuted, fontSize: 14 },
  text: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
}));
