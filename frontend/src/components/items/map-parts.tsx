import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { themed } from '@/hooks/use-palette';
import { count } from '@/utils/loan';
import { pointOf } from '@/utils/map';
import type { Place } from '@/utils/places';

export interface ItemsMapProps { places: Place[]; chosen: string; onChoose: (place: Place) => void }

/** The same label a place wears in the room. */
export function PlacePin({ place, on }: { place: Place; on: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.pin, on && styles.pinOn]}>
      <Text style={[styles.text, on && styles.textOn]} numberOfLines={1}>{place.name}, {place.items.length}</Text>
    </View>
  );
}

/** Says what the map leaves out. */
export function MapNote({ places }: { places: Place[] }) {
  const styles = useStyles();
  const missing = places.filter((place) => !pointOf(place)).reduce((sum, place) => sum + place.items.length, 0);
  if (!missing) return null;
  return <Text style={styles.note}>{count(missing, 'item is', 'items are')} not on the map, because the place has no pin.</Text>;
}

const useStyles = themed((colors) => ({
  pin: { height: 36, maxWidth: 170, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 11, backgroundColor: colors.light, boxShadow: '0px 6px 16px rgba(0,0,0,0.4)' },
  pinOn: { backgroundColor: colors.primary },
  text: { color: colors.onLight, fontSize: 13, fontWeight: '600' },
  textOn: { color: colors.onPrimary },
  note: { color: colors.textMuted, fontSize: 13, lineHeight: 18, marginTop: 10 },
}));
