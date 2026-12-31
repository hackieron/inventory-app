import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Toast from 'react-native-toast-message';

import ItemRow from '@/components/items/ItemRow';
import { Button, IconButton } from '@/components/ui/Button';
import { SearchField } from '@/components/ui/Field';
import { Chip, Notice, ScreenHeader, SectionHeader, Skeleton } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { themed, useColors } from '@/hooks/use-palette';
import BorrowingRequestCard from '@/features/borrowings/components/BorrowingRequestCard';
import BorrowingRequestModal from '@/features/borrowings/components/BorrowingRequestModal';
import LoanStrip, { type StripLoan } from '@/features/borrowings/components/LoanStrip';
import { useBorrowings } from '@/features/borrowings/hooks/useBorrowings';
import type { BorrowingRequest } from '@/types/borrowing';
import type { Item } from '@/types/item';
import { pickedDay, shortDate } from '@/utils/dates';
import { nounFor } from '@/utils/item-object';
import { firstName, loanState } from '@/utils/loan';

/** How many of the friends' things show before "Show more". */
const PAGE = 8;
const ANSWERS = { pending: 'waiting', approved: 'agreed', rejected: 'declined', cancelled: 'cancelled' };

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const shortName = (item: Parameters<typeof nounFor>[0]) => capital(nounFor(item) ?? item?.name ?? 'Item');

export default function BorrowingScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { data, failed, refreshing, load, refresh, act } = useBorrowings();
  const [asking, setAsking] = useState<Item | null>(null);
  const [sent, setSent] = useState<BorrowingRequest | null>(null);
  const [answering, setAnswering] = useState<{ id: number; action: 'approve' | 'reject' } | null>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [earlierOpen, setEarlierOpen] = useState(false);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const ownerOf = useMemo(() => new Map(data?.mine.map((request) => [request.item_id, request.item?.user?.name])), [data]);

  const loans = useMemo<StripLoan[]>(() => {
    if (!data) return [];
    const open = (item: Item) => () => router.push({ pathname: '/app/items/[id]', params: { id: String(item.id) } });
    return [
      ...data.lent.map((item) => {
        const { start, due } = loanState(item.current_borrowing!);
        const who = item.current_borrowing?.contact?.name;
        return { key: `lent-${item.id}`, label: `${shortName(item)}, lent${who ? ` to ${firstName(who)}` : ''}`, start, end: due, kind: 'lent' as const, onPress: open(item) };
      }),
      ...data.borrowed.map((loan) => {
        const { start, due } = loanState(loan);
        const owner = ownerOf.get(loan.item_id);
        return { key: `borrowed-${loan.id}`, label: `${shortName(loan.item)}, ${owner ? `from ${firstName(owner)}` : 'borrowed'}`, start, end: due, kind: 'borrowed' as const };
      }),
      ...data.incoming.filter(({ status }) => status === 'pending').map((request) => ({
        key: `asked-${request.id}`, label: `${shortName(request.item)}, ${firstName(request.requester?.name)} asked`, start: new Date(), end: pickedDay(request.expected_return_at), kind: 'asked' as const,
      })),
    ];
  }, [data, ownerOf]);

  const answer = async (request: BorrowingRequest, action: 'approve' | 'reject') => {
    setAnswering({ id: request.id, action });
    try {
      await act(action, request.id);
      const name = request.item?.name ?? 'The item';
      Toast.show(action === 'approve'
        ? { type: 'success', text1: `${name} is lent to ${firstName(request.requester?.name)}` }
        : { type: 'success', text1: 'Request declined' });
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'This was not saved', text2: error?.response?.data?.message ?? 'Check your connection, then try again.' });
    }
    setAnswering(null);
  };

  const cancel = async (request: BorrowingRequest) => {
    try {
      await act('cancel', request.id);
      Toast.show({ type: 'success', text1: 'Request cancelled' });
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'This was not saved', text2: error?.response?.data?.message ?? 'Check your connection, then try again.' });
    }
    setSent(null);
  };

  if (!data) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title="Borrowing" />
        {failed
          ? <Notice title="Your loans did not load" text="Check your connection, then try again." action="Try again" onAction={() => void load()} />
          : <View style={styles.side}><Skeleton rows={5} /></View>}
      </View>
    );
  }

  const requests = data.incoming.filter(({ status }) => status === 'pending');
  const waiting = data.mine.filter(({ status }) => status === 'pending');
  const earlier = [
    ...data.incoming.filter(({ status }) => status !== 'pending').map((request) => ({ request, who: request.requester?.name, text: `${firstName(request.requester?.name)} asked, ${request.status === 'approved' ? 'you agreed' : request.status === 'rejected' ? 'you declined' : 'then cancelled'}` })),
    ...data.mine.filter(({ status }) => status !== 'pending').map((request) => ({ request, who: request.item?.user?.name, text: `You asked ${firstName(request.item?.user?.name)}, ${ANSWERS[request.status]}` })),
  ].sort((a, b) => b.request.created_at.localeCompare(a.request.created_at));

  const needle = query.trim().toLowerCase();
  const fits = (item: Partial<Item> | null | undefined, owner?: string | null) =>
    (!category || item?.category?.name === category) &&
    (!needle || [item?.name, item?.category?.name, item?.location?.name, item?.description, item?.notes, item?.serial_number, owner].some((text) => text?.toLowerCase().includes(needle)));
  const categories = [...new Set([...data.shared, ...waiting.map(({ item }) => item)].flatMap((item) => item?.category?.name ?? []))].sort();
  const asked = waiting.filter(({ item }) => fits(item as Partial<Item>, item?.user?.name));
  const shared = data.shared.filter((item) => fits(item, item.user?.name));
  const nothingShared = data.shared.length === 0 && waiting.length === 0;

  const friends = (
    <View>
      <SectionHeader title="Friends are sharing" />
      {nothingShared && <Notice small object="tent" title="Nothing to borrow yet" text="When a friend shares something, it shows here." action="Find people" onAction={() => router.navigate('/app/tabs/contacts')} />}
      {!nothingShared && asked.length + shared.length === 0 && <Notice small title="Nothing matches" text="Try another word or category." />}
      <View style={styles.rows}>
        {asked.map((request) => (
          <ItemRow key={`asked-${request.id}`} item={request.item} text={`${request.item?.user?.name ?? 'A friend'}, you asked`} tone="accent" onPress={() => setSent(request)} />
        ))}
        {shared.slice(0, limit).map((item) => <ItemRow key={item.id} item={item} text={item.user?.name ?? 'A friend'} onPress={() => setAsking(item)} />)}
        {shared.length > limit && <Button label="Show more" kind="quiet" small onPress={() => setLimit((value) => value + PAGE)} />}
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Borrowing">
        {!nothingShared && <IconButton icon={searching ? 'close' : 'search'} label={searching ? 'Close search' : 'Search what friends share'} onPress={() => { setSearching((value) => !value); setQuery(''); setCategory(null); setLimit(PAGE); }} />}
      </ScreenHeader>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={colors.accent} colors={[colors.accent]} progressBackgroundColor={colors.surface} />}
      >
        {failed && <Text style={styles.stale}>Could not refresh. This is what loaded last.</Text>}
        {searching ? (
          <>
            <SearchField value={query} onChange={(value) => { setQuery(value); setLimit(PAGE); }} placeholder="Name, friend or place" autoFocus />
            {categories.length > 1 && (
              <View style={styles.chips}>
                <Chip label="All" on={!category} onPress={() => setCategory(null)} />
                {categories.map((name) => <Chip key={name} label={name} on={category === name} onPress={() => setCategory(name)} />)}
              </View>
            )}
            {friends}
          </>
        ) : (
          <>
            <LoanStrip loans={loans} />
            {requests.map((request) => (
              <BorrowingRequestCard key={request.id} request={request} busy={answering?.id === request.id ? answering.action : null} onAnswer={(action) => void answer(request, action)} />
            ))}
            {data.borrowed.length > 0 && (
              <View>
                <SectionHeader title="With you" />
                <View style={styles.rows}>
                  {data.borrowed.map((loan) => {
                    const { due, late } = loanState(loan);
                    const owner = ownerOf.get(loan.item_id);
                    const when = due ? (late ? `was due ${shortDate(due)}` : `back by ${shortDate(due)}`) : 'no return date';
                    return <ItemRow key={loan.id} item={loan.item} text={owner ? `${owner}, ${when}` : capital(when)} tone={late ? 'late' : 'accent'} />;
                  })}
                </View>
              </View>
            )}
            {friends}
            {earlier.length > 0 && (
              <View style={styles.rows}>
                <Button label={earlierOpen ? 'Hide earlier requests' : `Earlier requests, ${earlier.length}`} kind="quiet" small onPress={() => setEarlierOpen((value) => !value)} />
                {earlierOpen && earlier.map(({ request, text }) => <ItemRow key={request.id} item={request.item} text={text} />)}
              </View>
            )}
          </>
        )}
      </ScrollView>
      <BorrowingRequestModal
        item={asking}
        sent={sent}
        onClose={() => { setAsking(null); setSent(null); }}
        onCancel={cancel}
        onSent={(item) => {
          setAsking(null);
          Toast.show({ type: 'success', text1: `You asked ${firstName(item.user?.name)} for the ${nounFor(item) ?? 'item'}` });
          void load();
        }}
      />
    </View>
  );
}

const useStyles = themed((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  side: { paddingHorizontal: spacing.screen },
  content: { gap: 16, paddingHorizontal: spacing.screen, paddingTop: 4, paddingBottom: spacing.lg },
  rows: { gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stale: { color: colors.danger, fontSize: 14 },
}));
