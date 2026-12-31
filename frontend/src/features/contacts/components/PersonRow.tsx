import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { Text } from '@/components/ui/Text';
import { themed } from '@/hooks/use-palette';

type Props = {
  person?: { id: number; name: string; avatar?: string | null } | null;
  /** For a contact without an account. */
  name?: string;
  text: string;
  end?: ReactNode;
  children?: ReactNode;
};

export default function PersonRow({ person, name, text, end, children }: Props) {
  const styles = useStyles();
  const shown = person?.name ?? name ?? 'Someone';
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Avatar name={shown} path={person?.avatar ? `/users/${person.id}/avatar` : null} />
        <View style={styles.copy}>
          <Text style={styles.name} numberOfLines={1}>{shown}</Text>
          <Text style={styles.text} numberOfLines={1}>{text}</Text>
        </View>
        {end}
      </View>
      {children}
    </View>
  );
}

const useStyles = themed((colors) => ({
  card: { padding: 12, gap: 12, borderRadius: 16, backgroundColor: colors.surface },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontSize: 15, fontWeight: '600' },
  text: { color: colors.textMuted, fontSize: 14 },
}));
