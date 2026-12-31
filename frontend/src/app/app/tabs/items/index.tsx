import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { getItems } from '@/api/items';
import ItemRow, { useTones } from '@/components/items/ItemRow';
import ItemsMap from '@/components/items/ItemsMap';
import ItemThumb from '@/components/items/ItemThumb';
import Rooms, { Room } from '@/components/items/Room';
import { Button, IconButton } from '@/components/ui/Button';
import { SearchField } from '@/components/ui/Field';
import { Notice, ScreenHeader, SectionHeader, Segmented, Skeleton, useColumnWidth } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { themed, useColors } from '@/hooks/use-palette';
import type { Item } from '@/types/item';
import { count, itemStatus } from '@/utils/loan';
import { arrangeRooms, groupByPlace, placeName, type Place } from '@/utils/places';

type ViewMode = 'room' | 'grid' | 'map';

const VIEWS: { value: ViewMode; label: string }[] = [
  { value: 'room', label: 'Room' },
  { value: 'grid', label: 'Grid' },
  { value: 'map', label: 'Map' },
];
const GAP = 12;

const openItem = (item: Item) => router.push({ pathname: '/app/items/[id]', params: { id: String(item.id) } });
const addItem = () => router.push('/app/items/create');

function matches(item: Item, needle: string) {
  return [item.name, item.category?.name, item.location && placeName(item.location), item.current_borrowing?.contact?.name, item.serial_number, item.description, item.notes]
    .some((text) => text?.toLowerCase().includes(needle));
}

export default function ItemsScreen() {
  const colors = useColors();
  const styles = useStyles();
  const width = useColumnWidth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<ViewMode>('room');
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(await getItems());
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const places = useMemo(() => groupByPlace(items), [items]);
  const rooms = useMemo(() => arrangeRooms(places), [places]);
  // The place may be gone after an edit; then the fullest one is shown.
  const place = places.find(({ key }) => key === picked) ?? places[0];

  const retry = () => { setLoading(true); void load(); };
  const choose = (next: Place) => setPicked(next.key);
  const toggleSearch = () => { setSearching((value) => !value); setQuery(''); };

  const header = (
    <ScreenHeader title="My items">
      {items.length > 0 && <IconButton icon={searching ? 'close' : 'search'} label={searching ? 'Close search' : 'Search'} onPress={toggleSearch} />}
      <IconButton icon="plus" label="Add item" onPress={addItem} main />
    </ScreenHeader>
  );

  if (items.length === 0) {
    return (
      <View style={styles.screen}>
        {header}
        {failed && !loading ? (
          <Notice title="Your items did not load" text="Check your connection, then try again." action="Try again" onAction={retry} />
        ) : (
          <>
            <Room places={[]} width={width} />
            {loading ? <View style={[styles.side, styles.heading]}><Skeleton /></View> : (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Your room is empty</Text>
                <Text style={styles.emptyText}>Add something you own and say where you keep it. It will stand here.</Text>
                <Button label="Add item" onPress={addItem} small style={styles.emptyButton} />
              </View>
            )}
          </>
        )}
      </View>
    );
  }

  const needle = query.trim().toLowerCase();
  const found = needle ? items.filter((item) => matches(item, needle)) : items;
  const grid = view === 'grid' && !searching;
  const rows = searching || grid ? found : place.items;

  return (
    <View style={styles.screen}>
      {header}
      <View style={[styles.side, styles.controls]}>
        {searching
          ? <SearchField value={query} onChange={setQuery} placeholder="Name, place or person" autoFocus />
          : <Segmented options={VIEWS} value={view} onChange={setView} />}
      </View>
      <FlatList
        key={searching ? 'search' : view}
        data={rows}
        numColumns={grid ? 2 : 1}
        columnWrapperStyle={grid ? styles.gridRow : undefined}
        keyExtractor={(item) => String(item.id)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={colors.accent} colors={[colors.accent]} progressBackgroundColor={colors.surface} />}
        ListHeaderComponent={(
          <>
            {failed && <View style={styles.side}><Text style={styles.stale}>Could not refresh. This is what loaded last.</Text></View>}
            {!searching && view === 'room' && <Rooms rooms={rooms} chosen={place.key} onChoose={choose} onOpen={openItem} />}
            {!searching && view === 'map' && <ItemsMap places={places} chosen={place.key} onChoose={choose} />}
            <View style={[styles.side, styles.heading]}>
              {searching || grid
                ? <SectionHeader title={needle ? 'Found' : 'Everything'} note={count(found.length, 'item')} />
                : <SectionHeader title={place.name} note={count(place.items.length, 'item')} />}
            </View>
          </>
        )}
        ListEmptyComponent={<Notice title={`Nothing matches “${query.trim()}”`} text="Try another word." />}
        renderItem={({ item }) => {
          if (grid) return <GridCard item={item} width={(width - spacing.screen * 2 - GAP) / 2} />;
          const status = itemStatus(item);
          return <View style={[styles.side, styles.row]}><ItemRow item={item} text={status.text} tone={status.tone} onPress={() => openItem(item)} /></View>;
        }}
      />
    </View>
  );
}

function GridCard({ item, width }: { item: Item; width: number }) {
  const styles = useStyles();
  const tones = useTones();
  const status = itemStatus(item);
  return (
    <Pressable onPress={() => openItem(item)} accessibilityRole="button" accessibilityLabel={`${item.name}. ${status.text}`} style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}>
      <ItemThumb item={item} size={width - 16} />
      <View style={styles.cardCopy}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
        <Text style={[styles.cardText, { color: tones[status.tone] }]} numberOfLines={1}>
          {item.status === 'borrowed' ? status.text : placeName(item.location)}
        </Text>
      </View>
    </Pressable>
  );
}

const useStyles = themed((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  side: { paddingHorizontal: spacing.screen },
  controls: { paddingBottom: 6 },
  list: { paddingBottom: spacing.lg },
  heading: { paddingTop: 10 },
  row: { marginBottom: 10 },
  stale: { color: colors.danger, fontSize: 14, paddingVertical: 8 },
  gridRow: { gap: GAP, paddingHorizontal: spacing.screen, marginBottom: GAP },
  card: { padding: 8, borderRadius: 18, backgroundColor: colors.surface },
  pressed: { opacity: 0.8 },
  cardCopy: { paddingHorizontal: 6, paddingTop: 10, paddingBottom: 6, gap: 2 },
  cardTitle: { fontSize: 15, fontWeight: '600' },
  cardText: { fontSize: 13 },
  empty: { alignItems: 'center', paddingHorizontal: 36, paddingTop: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptyText: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 6 },
  emptyButton: { marginTop: 18, minWidth: 160 },
}));
