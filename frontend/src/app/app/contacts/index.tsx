import { useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Toast from 'react-native-toast-message';

import { getContacts, getIncomingFriendRequests, getSentFriendRequests, respondToFriendRequest, searchUsers, sendFriendRequest } from '@/api/contacts';
import { Button } from '@/components/ui/Button';
import { SearchField } from '@/components/ui/Field';
import { Notice, ScreenHeader, SectionHeader, Skeleton } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { themed, useColors } from '@/hooks/use-palette';
import PersonRow from '@/features/contacts/components/PersonRow';
import type { Contact, FriendRequest, FriendUser } from '@/types/contact';
import { firstName } from '@/utils/loan';
import { requestsChanged } from '@/utils/request-signal';

interface Data { friends: Contact[]; incoming: FriendRequest[]; sent: FriendRequest[] }

const isPending = ({ status }: FriendRequest) => status === 'pending';

function borrowedText({ borrowings_count: times = 0 }: Contact) {
  if (!times) return 'Has not borrowed from you yet';
  return times === 1 ? 'Borrowed from you once' : `Borrowed from you ${times} times`;
}

export default function PeopleScreen() {
  const colors = useColors();
  const styles = useStyles();
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<{ query: string; users: FriendUser[] | null }>({ query: '', users: [] });
  const [busy, setBusy] = useState<string | null>(null);
  const [earlierOpen, setEarlierOpen] = useState(false);
  const latest = useRef('');

  const load = useCallback(async () => {
    try {
      const [friends, incoming, sent] = await Promise.all([getContacts(), getIncomingFriendRequests(), getSentFriendRequests()]);
      setData({ friends, incoming, sent });
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const search = async (value: string) => {
    setQuery(value);
    const wanted = value.trim();
    latest.current = wanted;
    if (wanted.length < 2) return;
    let users: FriendUser[] | null = null;
    try { users = await searchUsers(wanted); } catch { /* null says it failed */ }
    // An answer to an earlier word must not replace a later one.
    if (latest.current === wanted) setFound({ query: wanted, users });
  };

  const run = async (key: string, action: () => Promise<unknown>, done: string) => {
    setBusy(key);
    try {
      await action();
      Toast.show({ type: 'success', text1: done });
      requestsChanged();
      await load();
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'This was not saved', text2: error?.response?.data?.message ?? 'Check your connection, then try again.' });
    }
    setBusy(null);
  };

  if (!data) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title="People" />
        {failed
          ? <Notice title="Your people did not load" text="Check your connection, then try again." action="Try again" onAction={() => void load()} />
          : <View style={styles.side}><Skeleton rows={5} /></View>}
      </View>
    );
  }

  const wanted = query.trim();
  const needle = wanted.toLowerCase();
  const asking = data.incoming.filter(isPending);
  const waiting = data.sent.filter(isPending);
  const earlier = [
    ...data.incoming.filter((request) => !isPending(request)).map((request) => ({ request, person: request.sender, text: request.status === 'accepted' ? 'Asked you, you accepted' : 'Asked you, you declined' })),
    ...data.sent.filter((request) => !isPending(request)).map((request) => ({ request, person: request.receiver, text: request.status === 'accepted' ? 'You asked, they accepted' : 'You asked, they declined' })),
  ].sort((a, b) => b.request.created_at.localeCompare(a.request.created_at));

  const friendIds = new Set(data.friends.map((friend) => friend.contact_user_id));
  const matching = data.friends.filter((friend) => `${friend.contact_user?.name ?? friend.name} ${friend.email ?? ''}`.toLowerCase().includes(needle));
  const ready = found.query === wanted;
  const others = found.users?.filter((user) => !friendIds.has(user.id)) ?? [];

  const stateOf = (user: FriendUser) => {
    if (waiting.some((request) => request.receiver_id === user.id)) return <Text style={styles.state}>Asked</Text>;
    const asked = asking.find((request) => request.sender_id === user.id);
    if (asked) return <Button label="Accept" small busy={busy === `in-${asked.id}`} onPress={() => void respond(asked, 'accepted')} />;
    return <Button label="Add" accessibilityLabel={`Add ${user.name}`} small busy={busy === `user-${user.id}`} onPress={() => void run(`user-${user.id}`, () => sendFriendRequest(user.id), `You asked ${firstName(user.name)}`)} />;
  };
  const respond = (request: FriendRequest, status: 'accepted' | 'rejected') =>
    run(`${status === 'accepted' ? 'in' : 'no'}-${request.id}`, () => respondToFriendRequest(request.id, status), status === 'accepted' ? `${firstName(request.sender?.name)} is now a friend` : 'Request declined');

  return (
    <View style={styles.screen}>
      <ScreenHeader title="People" />
      <View style={styles.search}><SearchField value={query} onChange={(value) => void search(value)} placeholder="Find someone by name or email" /></View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={colors.accent} colors={[colors.accent]} progressBackgroundColor={colors.surface} />}
      >
        {failed && <Text style={styles.stale}>Could not refresh. This is what loaded last.</Text>}
        {wanted ? (
          <>
            {matching.length > 0 && (
              <View>
                <SectionHeader title="Friends" />
                <View style={styles.rows}>{matching.map((friend) => <PersonRow key={friend.id} person={friend.contact_user} name={friend.name} text={borrowedText(friend)} />)}</View>
              </View>
            )}
            {wanted.length < 2 && <Text style={styles.hint}>Type at least two letters to look for more people.</Text>}
            {wanted.length >= 2 && !ready && <Skeleton rows={2} />}
            {wanted.length >= 2 && ready && others.length > 0 && (
              <View>
                <SectionHeader title="People you can add" />
                <View style={styles.rows}>{others.map((user) => <PersonRow key={user.id} person={user} text={user.email} end={stateOf(user)} />)}</View>
              </View>
            )}
            {wanted.length >= 2 && ready && !found.users && <Notice small title="The search did not work" text="Check your connection, then try again." action="Try again" onAction={() => void search(query)} />}
            {wanted.length >= 2 && ready && !!found.users && others.length + matching.length === 0 && <Notice small object="key" title={`No one found for “${wanted}”`} text="Check the spelling, or try their email." />}
          </>
        ) : (
          <>
            {asking.map((request) => (
              <PersonRow key={request.id} person={request.sender} text="Wants to be your friend here">
                <View style={styles.actions}>
                  <Button label="Accept" accessibilityLabel={`Accept ${request.sender?.name}`} small busy={busy === `in-${request.id}`} disabled={!!busy} onPress={() => void respond(request, 'accepted')} style={styles.action} />
                  <Button label="Decline" accessibilityLabel={`Decline ${request.sender?.name}`} kind="quiet" small busy={busy === `no-${request.id}`} disabled={!!busy} onPress={() => void respond(request, 'rejected')} style={styles.action} />
                </View>
              </PersonRow>
            ))}
            <View>
              <SectionHeader title="Friends" note={data.friends.length ? String(data.friends.length) : undefined} />
              {data.friends.length === 0
                ? <Notice small object="key" title="No friends here yet" text="Find someone above. Once they accept, you can lend each other things." />
                : <View style={styles.rows}>{data.friends.map((friend) => <PersonRow key={friend.id} person={friend.contact_user} name={friend.name} text={borrowedText(friend)} />)}</View>}
            </View>
            {waiting.length > 0 && (
              <View>
                <SectionHeader title="Waiting for an answer" />
                <View style={styles.rows}>{waiting.map((request) => <PersonRow key={request.id} person={request.receiver} text="You asked" />)}</View>
              </View>
            )}
            {earlier.length > 0 && (
              <View style={styles.rows}>
                <Button label={earlierOpen ? 'Hide earlier requests' : `Earlier requests, ${earlier.length}`} kind="quiet" small onPress={() => setEarlierOpen((value) => !value)} />
                {earlierOpen && earlier.map(({ request, person, text }) => <PersonRow key={request.id} person={person} text={text} />)}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const useStyles = themed((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  side: { paddingHorizontal: spacing.screen },
  search: { paddingHorizontal: spacing.screen, paddingBottom: 12 },
  content: { gap: 18, paddingHorizontal: spacing.screen, paddingTop: 4, paddingBottom: spacing.lg },
  rows: { gap: 10 },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1 },
  state: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  hint: { color: colors.textMuted, fontSize: 14 },
  stale: { color: colors.danger, fontSize: 14 },
}));
