import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { Button, IconButton } from '@/components/ui/Button';
import { Field, FormError } from '@/components/ui/Field';
import { Footer, useTopSpace } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { themed } from '@/hooks/use-palette';
import type { Item } from '@/types/item';
import { useItemForm } from '../hooks/useItemForm';
import DatePickerField from './DatePickerField';
import ItemImagePicker from './ItemImagePicker';
import PlaceField from './PlaceField';

/** Add an item, or edit the one given: the same page for both. */
export default function ItemForm({ item, onClose, onSaved }: { item?: Item; onClose: () => void; onSaved: () => void | Promise<void> }) {
  const styles = useStyles();
  const top = useTopSpace();
  const { values, setField, places, errors, saving, submit } = useItemForm(item);
  const save = async () => { if (await submit()) await onSaved(); };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: top }]}>
        <IconButton icon={item ? 'close' : 'back'} label={item ? 'Stop editing' : 'Back'} onPress={onClose} />
        <Text style={styles.title} accessibilityRole="header">{item ? 'Edit item' : 'Add item'}</Text>
        <View style={styles.balance} />
      </View>
      <ScrollView style={styles.fill} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <ItemImagePicker name={values.name} category={item?.category} value={values.image} existing={item?.image_url} onChange={(image) => setField('image', image)} />
        <View style={styles.form}>
          <Field label="Name" placeholder="Cordless drill" value={values.name} onChangeText={(value) => setField('name', value)} wrong={!!errors.name} maxLength={255} />
          <PlaceField values={values} setField={setField} places={places} wrong={!!errors.locationName} />
          <DatePickerField label="Bought on" emptyLabel="Pick a date" value={values.purchaseDate} onChange={(value) => setField('purchaseDate', value)} wrong={!!errors.purchaseDate} />
          <Field label="Serial number" optional placeholder="SN-123456" autoCapitalize="characters" autoCorrect={false} value={values.serialNumber} onChangeText={(value) => setField('serialNumber', value)} wrong={!!errors.serialNumber} maxLength={255} />
          <Field label="Description" optional multiline placeholder="What it is and what comes with it" value={values.description} onChangeText={(value) => setField('description', value)} />
          <Field label="Notes" optional multiline placeholder="Anything to remember" value={values.notes} onChangeText={(value) => setField('notes', value)} />
        </View>
      </ScrollView>
      <Footer>
        {!!errors.form && <View style={styles.error}><FormError>{errors.form}</FormError></View>}
        <Button label={item ? 'Save changes' : 'Add item'} onPress={save} busy={saving} />
      </Footer>
    </KeyboardAvoidingView>
  );
}

const useStyles = themed((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.screen, paddingBottom: 12 },
  title: { fontSize: 17, fontWeight: '600' },
  balance: { width: 44 },
  form: { gap: 20, paddingHorizontal: spacing.screen, paddingTop: 24, paddingBottom: 24 },
  error: { marginBottom: 12 },
}));
