import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { IconButton } from '@/components/ui/Button';
import { NATIVE_DRIVER, useColumnWidth } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { OBJECTS, ROOM_IMAGES } from '@/constants/objects';
import { ROOM } from '@/constants/room';
import { themed, useAppearance } from '@/hooks/use-palette';
import type { Item } from '@/types/item';
import { objectFor } from '@/utils/item-object';
import type { Place } from '@/utils/places';

/** Extra width on each side; the picture is already cropped to the room. */
const BLEED = 0;
const TOP = 6;
/** How much of an object's own box answers to a tap; the boxes overlap. */
const TAP = 40;

const LABEL_SPOTS = [
  { left: 20, top: 0.006 },
  { right: 14, top: 0.175 },
  { left: 20, top: 0.71 },
] as const;

type RoomProps = {
  places: (Place | null)[];
  width: number;
  chosen?: string | null;
  onChoose?: (place: Place) => void;
  onOpen?: (item: Item) => void;
};

/** One cutaway room with the things of up to three places standing in it. */
export function Room({ places, width, chosen, onChoose, onOpen }: RoomProps) {
  const styles = useStyles();
  const { scheme } = useAppearance();
  const w = width + BLEED * 2;
  const h = w / ROOM.aspect;
  const total = places.reduce((sum, place) => sum + (place?.items.length ?? 0), 0);

  return (
    <View style={{ width, height: h + TOP + 5 }}>
      <Image
        source={ROOM_IMAGES[scheme]}
        style={[styles.room, { left: -BLEED, top: TOP, width: w, height: h }]}
        accessibilityLabel={total ? 'A room with your things where you keep them' : 'An empty room'}
      />
      {places.map((place, zone) => place && ROOM.zones[zone]
        .map((slot, index) => ({ slot, item: place.items[index], index }))
        .filter(({ item }) => item)
        // Things nearer to the viewer are drawn last.
        .sort((a, b) => a.slot.y - b.slot.y)
        .map(({ slot, item, index }) => {
          const size = ROOM.sprite * slot.k * w;
          return (
            <Standing
              key={item.id}
              item={item}
              size={size}
              left={slot.x * w - ROOM.ax * size - BLEED}
              top={slot.y * h - ROOM.ay * size + TOP}
              delay={zone * 60 + index * 45}
              lifted={place.key === chosen}
              onPress={onOpen && (() => onOpen(item))}
            />
          );
        }))}
      {onChoose && places.map((place, zone) => {
        if (!place) return null;
        const { top, ...side } = LABEL_SPOTS[zone];
        const on = place.key === chosen;
        return (
          <Pressable
            key={place.key}
            onPress={() => onChoose(place)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={[styles.label, side, { top: top * h + TOP, maxWidth: width * 0.48 }, on && styles.labelOn]}
          >
            <Text style={[styles.labelText, on && styles.labelTextOn]} numberOfLines={1}>{place.name}</Text>
            <Text style={[styles.labelText, styles.labelCount, on && styles.labelTextOn]}>, {place.items.length}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type StandingProps = { item: Item; size: number; left: number; top: number; delay: number; lifted: boolean; onPress?: () => void };

/** An object set down in the room. A lent one is only a faint ghost of itself. */
function Standing({ item, size, left, top, delay, lifted, onPress }: StandingProps) {
  const styles = useStyles();
  const still = useReducedMotion();
  const [drop] = useState(() => new Animated.Value(still ? 1 : 0));
  const [hop] = useState(() => new Animated.Value(0));
  const seen = useRef(false);
  const away = item.status === 'borrowed';

  useEffect(() => {
    const animation = Animated.timing(drop, { toValue: 1, duration: still ? 0 : 280, delay: still ? 0 : delay, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [drop, delay, still]);

  // A small hop when its place is chosen, not on the first showing.
  useEffect(() => {
    if (!seen.current) { seen.current = true; return; }
    if (!lifted || still) return;
    const step = (toValue: number, duration: number) => Animated.timing(hop, { toValue, duration, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE_DRIVER });
    const animation = Animated.sequence([step(-6, 110), step(0, 150)]);
    animation.start();
    return () => { animation.stop(); };
  }, [hop, lifted, still]);

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.standing, {
        left, top, width: size, height: size,
        opacity: drop,
        transform: [{ translateY: Animated.add(hop, drop.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] })) }],
      }]}
    >
      <Image source={OBJECTS[objectFor(item)].sprite} style={[styles.sprite, away && styles.ghost]} accessible={false} />
      {onPress && (
        // The list below names every item, so a screen reader is not sent through the picture as well.
        <Pressable onPress={onPress} accessible={false} tabIndex={-1} aria-hidden style={[styles.tap, { left: (size - TAP) / 2, top: size * ROOM.ay - TAP }]} />
      )}
    </Animated.View>
  );
}

type RoomsProps = Omit<RoomProps, 'places' | 'width'> & { rooms: (Place | null)[][] };

/** Rooms side by side: swipe, or use the arrows. */
export default function Rooms({ rooms, chosen, onChoose, onOpen }: RoomsProps) {
  const styles = useStyles();
  const width = useColumnWidth();
  const still = useReducedMotion();
  const pager = useRef<ScrollView>(null);
  const [page, setPage] = useState(() => Math.max(0, rooms.findIndex((room) => room.some((place) => place?.key === chosen))));
  const [start] = useState(page);

  const turnTo = (next: number) => pager.current?.scrollTo({ x: next * width, animated: !still });
  const settle = (x: number) => {
    const next = Math.max(0, Math.min(rooms.length - 1, Math.round(x / width)));
    if (next === page) return;
    setPage(next);
    const first = rooms[next].find((place) => place);
    if (first && !rooms[next].some((place) => place?.key === chosen)) onChoose?.(first);
  };

  if (rooms.length === 1) return <Room places={rooms[0]} width={width} chosen={chosen} onChoose={onChoose} onOpen={onOpen} />;

  return (
    <View>
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: start * width, y: 0 }}
        scrollEventThrottle={32}
        onScroll={(event) => settle(event.nativeEvent.contentOffset.x)}
      >
        {rooms.map((room, index) => (
          <Room key={index} places={room} width={width} chosen={chosen} onChoose={onChoose} onOpen={onOpen} />
        ))}
      </ScrollView>
      <View style={styles.pages}>
        <IconButton icon="back" label="Previous room" onPress={() => turnTo(page - 1)} disabled={page === 0} />
        <Text style={styles.pageText}>Room {page + 1} of {rooms.length}</Text>
        <IconButton icon="chevron" label="Next room" onPress={() => turnTo(page + 1)} disabled={page === rooms.length - 1} />
      </View>
    </View>
  );
}

const useStyles = themed((colors) => ({
  room: { position: 'absolute' },
  standing: { position: 'absolute' },
  sprite: { width: '100%', height: '100%' },
  ghost: { opacity: 0.32 },
  tap: { position: 'absolute', width: TAP, height: TAP },
  label: { position: 'absolute', flexDirection: 'row', alignItems: 'center', height: 44, paddingHorizontal: 12, borderRadius: 12, backgroundColor: colors.light, boxShadow: '0px 6px 16px rgba(0,0,0,0.4)' },
  labelOn: { backgroundColor: colors.primary },
  labelText: { flexShrink: 1, color: colors.onLight, fontSize: 13, fontWeight: '600' },
  labelCount: { flexShrink: 0 },
  labelTextOn: { color: colors.onPrimary },
  pages: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 8 },
  pageText: { color: colors.textMuted, fontSize: 14, minWidth: 100, textAlign: 'center' },
}));
