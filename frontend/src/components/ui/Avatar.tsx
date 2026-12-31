import { useState } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { themed } from '@/hooks/use-palette';
import { useAuthImageSource } from '@/hooks/use-auth-image-source';
import { Text } from './Text';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8000/api';

/** A person's picture, or their initials. `path` is the API path the picture is at. */
export function Avatar({ name, path, size = 52 }: { name?: string | null; path?: string | null; size?: number }) {
  const styles = useStyles();
  const source = useAuthImageSource(path ? `${API_URL}${path}` : null);
  const [broken, setBroken] = useState<string | null>(null);
  const initials = (name ?? '').split(/\s+/).filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: size * 0.27 }]}>
      <Text style={{ fontSize: size * 0.32, fontWeight: '700' }}>{initials}</Text>
      {source && source.uri !== broken && <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" onError={() => setBroken(source.uri)} />}
    </View>
  );
}

const useStyles = themed((colors) => ({
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: colors.tile },
}));
