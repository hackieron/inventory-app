import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { themed, useColors } from '@/hooks/use-palette';
import { NATIVE_DRIVER } from './Screen';

export function Switch({ on, label, busy, onPress }: { on: boolean; label: string; busy?: boolean; onPress: () => void }) {
  const colors = useColors();
  const styles = useStyles();
  const still = useReducedMotion();
  const [slide] = useState(() => new Animated.Value(on ? 1 : 0));

  useEffect(() => {
    const animation = Animated.timing(slide, { toValue: on ? 1 : 0, duration: still ? 0 : 160, useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [slide, on, still]);

  return (
    <Pressable onPress={onPress} disabled={busy} accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: on, busy: !!busy }} hitSlop={8} style={styles.touch}>
      <View style={[styles.track, on && styles.trackOn]}>
        <Animated.View style={[styles.thumb, on && styles.thumbOn, { transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }]}>
          {busy && <ActivityIndicator size={12} color={on ? colors.primary : colors.onLight} />}
        </Animated.View>
      </View>
    </Pressable>
  );
}

const useStyles = themed((colors) => ({
  touch: { height: 44, justifyContent: 'center', marginVertical: -12 },
  track: { width: 50, height: 30, borderRadius: 15, padding: 4, backgroundColor: colors.track },
  trackOn: { backgroundColor: colors.primary },
  thumb: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.light },
  thumbOn: { backgroundColor: colors.onPrimary },
}));
