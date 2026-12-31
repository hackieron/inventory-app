import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import Toast from 'react-native-toast-message';

import { returnBorrowing } from '@/api/borrowings';
import { getItem, toggleItemBorrowable } from '@/api/items';
import { CurrentBorrowingCard } from '@/components/item-details/CurrentBorrowingCard';
import { InfoRow } from '@/components/item-details/InfoRow';
import { ItemHistory } from '@/components/item-details/ItemHistory';
import Spotlight from '@/components/item-details/Spotlight';
import { Button, IconButton } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Footer, Notice, SectionHeader, Skeleton, useTopSpace } from '@/components/ui/Screen';
import { Switch } from '@/components/ui/Switch';
import { Text } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { themed, useColors } from '@/hooks/use-palette';
import ItemForm from '@/features/items/components/ItemForm';
import { useAuthImageSource } from '@/hooks/use-auth-image-source';
import type { Item } from '@/types/item';
import { pickedDay, shortDate } from '@/utils/dates';
import { objectFor } from '@/utils/item-object';
import { placeName } from '@/utils/places';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/app/tabs/items'));

export default function ItemDetailsScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const top = useTopSpace();
  const [item, setItem] = useState<Item | null>(null);
  const [problem, setProblem] = useState<'gone' | 'failed' | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<'return' | 'share' | null>(null);
  const photo = useAuthImageSource(item?.image_url);

  const load = useCallback(async () => {
    try {
      setItem(await getItem(Number(id)));
      setProblem(null);
    } catch (error: any) {
      setProblem(error?.response?.status === 404 ? 'gone' : 'failed');
    }
  }, [id]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  if (item && editing) {
    return <ItemForm item={item} onClose={() => setEditing(false)} onSaved={async () => { await load(); setEditing(false); }} />;
  }

  if (!item) {
    return (
      <View style={styles.screen}>
        <View style={[styles.bar, { paddingTop: top }]}><IconButton icon="back" label="Back" onPress={goBack} /></View>
        {problem === 'gone' && <Notice title="This item is not here" text="It may have been removed." action="Back to my items" onAction={() => router.replace('/app/tabs/items')} />}
        {problem === 'failed' && <Notice title="This item did not load" text="Check your connection, then try again." action="Try again" onAction={() => { setProblem(null); void load(); }} />}
        {!problem && <View style={styles.loading}><Skeleton /></View>}
      </View>
    );
  }

  const loan = item.status === 'borrowed' ? item.current_borrowing : null;
  const bought = pickedDay(item.purchase_date);

  const markReturned = async () => {
    if (!loan) return;
    setBusy('return');
    try {
      await returnBorrowing(loan.id);
      Toast.show({ type: 'success', text1: `${item.name} is back`, text2: item.location ? `Stored at ${placeName(item.location)}` : undefined });
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'This was not saved', text2: error?.response?.data?.message ?? 'Check your connection, then try again.' });
    }
    await load();
    setBusy(null);
  };

  const toggleShared = async () => {
    setBusy('share');
    try {
      await toggleItemBorrowable(item.id);
      await load();
    } catch {
      Toast.show({ type: 'error', text1: 'This was not saved', text2: 'Check your connection, then try again.' });
    }
    setBusy(null);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Spotlight kind={objectFor(item)} name={item.name} photo={photo} height={372} />

        <View style={styles.body}>
          <View>
            <Text style={styles.name} accessibilityRole="header">{item.name}</Text>
            <View style={styles.place}>
              <Icon name="pin" size={18} color={colors.textMuted} />
              <Text style={styles.placeText} numberOfLines={1}>{placeName(item.location)}</Text>
            </View>
          </View>

          {loan && <CurrentBorrowingCard borrowing={loan} />}

          <View>
            {!!item.serial_number && <InfoRow label="Serial number" value={item.serial_number} />}
            {!!bought && <InfoRow label="Bought" value={shortDate(bought, true)} />}
            {!!item.category && <InfoRow label="Category" value={item.category.name} />}
            {/* While it is away this cannot be changed, so it is only told. */}
            {item.status === 'borrowed'
              ? <InfoRow label="Friends can borrow" value={item.is_borrowable ? 'On' : 'Off'} />
              : <InfoRow label="Friends can borrow"><Switch on={item.is_borrowable} label="Friends can borrow" busy={busy === 'share'} onPress={toggleShared} /></InfoRow>}
          </View>

          {!!item.description && <View><SectionHeader title="Description" /><Text style={styles.text}>{item.description}</Text></View>}
          {!!item.notes && <View><SectionHeader title="Notes" /><Text style={styles.text}>{item.notes}</Text></View>}
          <ItemHistory histories={item.histories} />
        </View>
      </ScrollView>

      <View style={[styles.bar, styles.floating, { paddingTop: top }]} pointerEvents="box-none">
        <IconButton icon="back" label="Back" onPress={goBack} />
        <IconButton icon="pencil" label="Edit item" onPress={() => setEditing(true)} />
      </View>

      {loan && <Footer><Button label="Mark as returned" onPress={markReturned} busy={busy === 'return'} /></Footer>}
    </View>
  );
}

const useStyles = themed((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: spacing.lg },
  bar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.screen },
  floating: { position: 'absolute', left: 0, right: 0, top: 0 },
  loading: { padding: spacing.screen },
  body: { gap: 22, paddingHorizontal: spacing.screen, paddingTop: 4 },
  name: { fontSize: 26, lineHeight: 34, fontWeight: '700', letterSpacing: -0.5 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  placeText: { flexShrink: 1, color: colors.textMuted, fontSize: 15 },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 23 },
}));
