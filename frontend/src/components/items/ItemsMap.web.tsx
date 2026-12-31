import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pressable, View } from 'react-native';

import { radius, spacing } from '@/constants/theme';
import { themed, useAppearance } from '@/hooks/use-palette';
import { HOME, MAP_STYLES, boundsOf, pointOf } from '@/utils/map';
import { foldCredit, maplibregl } from '@/utils/maplibre-web';
import { MapNote, PlacePin, type ItemsMapProps } from './map-parts';

export default function ItemsMap({ places, chosen, onChoose }: ItemsMapProps) {
  const { scheme } = useAppearance();
  const styles = useStyles();
  const container = useRef<View>(null);
  const [pins, setPins] = useState<{ key: string; element: HTMLElement }[]>([]);

  useEffect(() => {
    if (!container.current) return;
    const pinned = places.flatMap((place) => { const point = pointOf(place); return point ? [{ key: place.key, point }] : []; });
    const map = new maplibregl.Map({
      container: container.current as unknown as HTMLElement,
      style: MAP_STYLES[scheme],
      center: HOME,
      zoom: 11,
      // The page scrolls past the map; the buttons zoom it.
      scrollZoom: false,
      attributionControl: { compact: true },
      ...(pinned.length && { bounds: boundsOf(pinned.map(({ point }) => point)), fitBoundsOptions: { padding: 50 } }),
    });
    foldCredit(map);
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    // React draws each label into the element the map moves around.
    setPins(pinned.map(({ key, point }) => {
      const element = document.createElement('div');
      new maplibregl.Marker({ element }).setLngLat(point).addTo(map);
      return { key, element };
    }));
    return () => map.remove();
  }, [places, scheme]);

  return (
    <View style={styles.wrap}>
      <View style={styles.frame}><View ref={container} style={styles.map} /></View>
      {pins.map(({ key, element }) => {
        const place = places.find((candidate) => candidate.key === key);
        return place && createPortal(
          <Pressable onPress={() => onChoose(place)} accessibilityRole="button" accessibilityState={{ selected: key === chosen }}>
            <PlacePin place={place} on={key === chosen} />
          </Pressable>,
          element,
          key,
        );
      })}
      <MapNote places={places} />
    </View>
  );
}

const useStyles = themed((colors) => ({
  wrap: { paddingHorizontal: spacing.screen, paddingTop: 6 },
  frame: { height: 320, overflow: 'hidden', borderRadius: radius.lg, backgroundColor: colors.surface },
  map: { flex: 1 },
}));
