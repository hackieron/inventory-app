import { View } from 'react-native';

import { Field } from '@/components/ui/Field';
import { Chip } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { themed } from '@/hooks/use-palette';
import { placeName } from '@/utils/places';
import type { ItemFormValues, PlaceOption, SetField } from '../types';
import LocationMapPicker from './LocationMapPicker';

type Props = { values: ItemFormValues; setField: SetField; places: PlaceOption[]; wrong: boolean };

/** Where the item is kept: one of the person's places, or a new one with a name and a pin. */
export default function PlaceField({ values, setField, places, wrong }: Props) {
  const styles = useStyles();
  const chosen = places.find(({ id }) => id === values.placeId);
  // With no places yet, the first one is simply described.
  const describing = values.newPlace || places.length === 0;

  const change = (update: () => void) => { setField('newPlace', true); update(); };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Where you keep it<Text style={styles.optional}>, optional</Text></Text>
      {places.length > 0 && (
        <View style={styles.chips}>
          {places.map((place) => {
            const on = !values.newPlace && place.id === values.placeId;
            return <Chip key={place.id} label={placeName(place)} on={on} onPress={() => { setField('newPlace', false); setField('placeId', on ? null : place.id); }} />;
          })}
          <Chip label="New place" on={values.newPlace} onPress={() => setField('newPlace', !values.newPlace)} />
        </View>
      )}
      {!describing && !!chosen?.address && chosen.address !== placeName(chosen) && <Text style={styles.address}>{chosen.address}</Text>}
      {describing && (
        <View style={styles.new}>
          <Field label="Name of the place" placeholder="Garage shelf" value={values.locationName} onChangeText={(value) => change(() => setField('locationName', value))} wrong={wrong} maxLength={255} />
          <LocationMapPicker value={values.coordinates} onChange={(value) => change(() => setField('coordinates', value))} onAddressChange={(value) => setField('address', value)} />
          <Field label="Address" optional placeholder="Street and city" value={values.address} onChangeText={(value) => change(() => setField('address', value))} maxLength={255} />
        </View>
      )}
    </View>
  );
}

const useStyles = themed((colors) => ({
  field: { gap: 10 },
  label: { fontSize: 14, fontWeight: '600' },
  optional: { color: colors.textMuted, fontWeight: '400' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  address: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  new: { gap: 16, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.border },
}));
