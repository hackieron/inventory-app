import { View } from 'react-native';
import { Camera, Map, Marker, type InitialViewState } from '@maplibre/maplibre-react-native';

import { radius, spacing } from '@/constants/theme';
import { themed, useAppearance } from '@/hooks/use-palette';
import { HOME, MAP_STYLES, boundsOf, pointOf, type LngLat } from '@/utils/map';
import { MapNote, PlacePin, type ItemsMapProps } from './map-parts';

export default function ItemsMap({ places, chosen, onChoose }: ItemsMapProps) {
  const { scheme } = useAppearance();
  const styles = useStyles();
  const pinned = places.flatMap((place) => { const point = pointOf(place); return point ? [{ place, point }] : []; });
  const points: LngLat[] = pinned.map(({ point }) => point);
  const start: InitialViewState = points.length ? { bounds: boundsOf(points), padding: { top: 50, right: 50, bottom: 50, left: 50 } } : { center: HOME, zoom: 11 };

  return (
    <View style={styles.wrap}>
      <View style={styles.frame}>
        <Map style={styles.map} mapStyle={MAP_STYLES[scheme]}>
          <Camera initialViewState={start} />
          {pinned.map(({ place, point }) => (
            <Marker key={place.key} lngLat={point} onPress={() => onChoose(place)}>
              <PlacePin place={place} on={place.key === chosen} />
            </Marker>
          ))}
        </Map>
      </View>
      <MapNote places={places} />
    </View>
  );
}

const useStyles = themed((colors) => ({
  wrap: { paddingHorizontal: spacing.screen, paddingTop: 6 },
  frame: { height: 320, overflow: 'hidden', borderRadius: radius.lg, backgroundColor: colors.surface },
  map: { flex: 1 },
}));
