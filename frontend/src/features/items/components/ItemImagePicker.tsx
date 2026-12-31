import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { ImagePickerAsset } from 'expo-image-picker';

import Spotlight from '@/components/item-details/Spotlight';
import { Button } from '@/components/ui/Button';
import { FormError } from '@/components/ui/Field';
import { spacing } from '@/constants/theme';
import { useAuthImageSource } from '@/hooks/use-auth-image-source';
import type { Item } from '@/types/item';
import { objectFor } from '@/utils/item-object';

interface Props {
  name: string;
  category?: Item['category'];
  value: ImagePickerAsset | null;
  existing?: string | null;
  onChange: (image: ImagePickerAsset | null) => void;
}

/** Shows the item as it will look: its photo, or the object its name makes. */
export default function ItemImagePicker({ name, category, value, existing, onChange }: Props) {
  const saved = useAuthImageSource(existing);
  const [problem, setProblem] = useState('');

  async function choose(source: 'camera' | 'gallery') {
    setProblem('');
    try {
      const permission = source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setProblem(`Allow access to your ${source === 'camera' ? 'camera' : 'photos'} in the phone’s settings first.`);
        return;
      }
      const options = { mediaTypes: ['images' as const], allowsEditing: true, quality: 0.8 };
      const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
      if (!result.canceled && result.assets[0]) onChange(result.assets[0]);
    } catch {
      setProblem('That photo could not be opened. Try another one.');
    }
  }

  return (
    <View>
      <Spotlight kind={objectFor({ name, category })} name={name || 'New item'} photo={value ? { uri: value.uri } : saved} height={236} />
      <View style={styles.actions}>
        {Platform.OS !== 'web' && <Button label="Take photo" icon="camera" kind="quiet" small onPress={() => choose('camera')} style={styles.action} />}
        <Button label={value || existing ? 'Change photo' : 'Choose photo'} icon="image" kind="quiet" small onPress={() => choose('gallery')} style={styles.action} />
        {value && <Button label="Undo" accessibilityLabel="Undo photo" kind="quiet" small onPress={() => onChange(null)} />}
      </View>
      {!!problem && <View style={styles.problem}><FormError>{problem}</FormError></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: spacing.screen, marginTop: 8 },
  action: { flex: 1 },
  problem: { paddingHorizontal: spacing.screen, marginTop: 12 },
});
