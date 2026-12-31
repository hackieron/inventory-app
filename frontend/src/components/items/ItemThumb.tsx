import { useState } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { OBJECTS } from '@/constants/objects';
import { themed } from '@/hooks/use-palette';
import { useAuthImageSource } from '@/hooks/use-auth-image-source';
import { objectFor } from '@/utils/item-object';

type Props = {
  item: { name?: string | null; image_url?: string | null; category?: { name: string } | null } | null | undefined;
  size?: number;
  /** Without its tile the object stands free; a photo keeps its rounded corners. */
  bare?: boolean;
};

/** An item in small: the person's own photo when there is one, else its 3D object. */
export default function ItemThumb({ item, size = 64, bare }: Props) {
  const styles = useStyles();
  const photo = useAuthImageSource(item?.image_url);
  const [broken, setBroken] = useState(false);
  const own = photo && !broken;

  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: size > 70 ? 14 : 12 }, bare && !own && styles.bare]}>
      {own ? (
        <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" transition={160} cachePolicy="memory-disk" onError={() => setBroken(true)} />
      ) : (
        <Image source={OBJECTS[objectFor(item)].still} style={{ width: size * 0.94, height: size * 0.94 }} contentFit="contain" />
      )}
    </View>
  );
}

const useStyles = themed((colors) => ({
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: colors.tile },
  bare: { backgroundColor: 'transparent' },
}));
