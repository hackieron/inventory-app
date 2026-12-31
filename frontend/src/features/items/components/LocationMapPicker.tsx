import { useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Camera, Map, Marker, type CameraRef } from '@maplibre/maplibre-react-native';
import * as Location from 'expo-location';

import { useAppearance } from '@/hooks/use-palette';
import { HOME, MAP_STYLES } from '@/utils/map';
import { MapFrame, MapPin, type LocationMapPickerProps, type MapCoordinates } from './map-frame';

export default function LocationMapPicker({ value, onChange, onAddressChange }: LocationMapPickerProps) {
  const { scheme } = useAppearance();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [start] = useState(value);
  const camera = useRef<CameraRef>(null);

  const pick = async (coordinates: MapCoordinates) => {
    setProblem('');
    onChange(coordinates);
    onAddressChange('');
    try {
      const [place] = await Location.reverseGeocodeAsync(coordinates);
      if (place) onAddressChange([place.streetNumber, place.street, place.district, place.city, place.region, place.postalCode, place.country].filter(Boolean).join(', '));
    } catch {
      // The pin is enough; the address can be typed.
    }
  };

  const locate = async () => {
    setBusy(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setProblem('Allow location in the phone’s settings first.');
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      await pick({ latitude: coords.latitude, longitude: coords.longitude });
      camera.current?.flyTo({ center: [coords.longitude, coords.latitude], duration: 500 });
    } catch {
      setProblem('Your location could not be found. Tap the map instead.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <MapFrame pinned={!!value} busy={busy} problem={problem} onLocate={locate}>
      <Map style={styles.map} mapStyle={MAP_STYLES[scheme]} onPress={(event) => void pick({ latitude: event.nativeEvent.lngLat[1], longitude: event.nativeEvent.lngLat[0] })}>
        <Camera ref={camera} initialViewState={{ zoom: 13, center: start ? [start.longitude, start.latitude] : HOME }} />
        {value && <Marker lngLat={[value.longitude, value.latitude]}><MapPin /></Marker>}
      </Map>
    </MapFrame>
  );
}

const styles = StyleSheet.create({ map: { flex: 1 } });
