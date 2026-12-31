import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { StyleSheet, View } from 'react-native';

import { useAppearance } from '@/hooks/use-palette';
import { HOME, MAP_STYLES } from '@/utils/map';
import { foldCredit, maplibregl } from '@/utils/maplibre-web';
import { MapFrame, MapPin, type LocationMapPickerProps } from './map-frame';

export default function LocationMapPicker({ value, onChange }: LocationMapPickerProps) {
  const { scheme } = useAppearance();
  const container = useRef<View>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [start] = useState(value);
  const [pin] = useState(() => (typeof document === 'undefined' ? null : document.createElement('div')));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const pick = useEffectEvent((longitude: number, latitude: number) => { setProblem(''); onChange({ latitude, longitude }); });

  useEffect(() => {
    if (!container.current) return;
    const made = new maplibregl.Map({
      container: container.current as unknown as HTMLElement,
      style: MAP_STYLES[scheme],
      center: start ? [start.longitude, start.latitude] : HOME,
      zoom: 13,
      scrollZoom: false,
      attributionControl: { compact: true },
    });
    foldCredit(made);
    made.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    made.on('click', (event: maplibregl.MapMouseEvent) => pick(event.lngLat.lng, event.lngLat.lat));
    map.current = made;
    return () => { made.remove(); map.current = null; };
  }, [start, scheme]);

  useEffect(() => {
    if (!map.current || !value || !pin) return;
    const marker = new maplibregl.Marker({ element: pin, draggable: true }).setLngLat([value.longitude, value.latitude]).addTo(map.current);
    marker.on('dragend', () => { const { lng, lat } = marker.getLngLat(); pick(lng, lat); });
    return () => { marker.remove(); };
  }, [value, pin, scheme]);

  const locate = () => {
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBusy(false);
        setProblem('');
        onChange({ latitude: coords.latitude, longitude: coords.longitude });
        map.current?.flyTo({ center: [coords.longitude, coords.latitude], zoom: 15 });
      },
      () => { setBusy(false); setProblem('Your location could not be found. Tap the map instead.'); },
      { timeout: 10000 },
    );
  };

  return (
    <MapFrame pinned={!!value} busy={busy} problem={problem} onLocate={locate}>
      <View ref={container} style={styles.map} />
      {pin && createPortal(<MapPin />, pin)}
    </MapFrame>
  );
}

const styles = StyleSheet.create({ map: { flex: 1 } });
