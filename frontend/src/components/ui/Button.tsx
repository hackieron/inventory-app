import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius } from '@/constants/theme';
import { themed, useColors } from '@/hooks/use-palette';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** main: the one main action. quiet: an outline beside it. */
  kind?: 'main' | 'quiet';
  icon?: IconName;
  busy?: boolean;
  disabled?: boolean;
  small?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, kind = 'main', icon, busy, disabled, small, accessibilityLabel, style }: ButtonProps) {
  const colors = useColors();
  const styles = useStyles();
  const color = kind === 'main' ? colors.onPrimary : colors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={busy || disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ busy: !!busy, disabled: !!(busy || disabled) }}
      style={({ pressed }) => [
        styles.button,
        small && styles.small,
        kind === 'main' ? styles.main : styles.quiet,
        (pressed || busy || disabled) && styles.dim,
        style,
      ]}
    >
      {/* The label stays in place while busy, so the button never changes width. */}
      <View style={[styles.inner, busy && styles.hidden]}>
        {icon && <Icon name={icon} size={20} color={color} />}
        <Text style={[styles.label, small && styles.smallLabel, { color }]} numberOfLines={1}>{label}</Text>
      </View>
      {busy && <ActivityIndicator color={color} style={StyleSheet.absoluteFill} />}
    </Pressable>
  );
}

type IconButtonProps = { icon: IconName; label: string; onPress: () => void; main?: boolean; selected?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> };

export function IconButton({ icon, label, onPress, main, selected, disabled, style }: IconButtonProps) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      style={({ pressed }) => [styles.icon, main && styles.main, pressed && styles.dim, disabled && styles.off, style]}
    >
      <Icon name={icon} color={main ? colors.onPrimary : selected ? colors.accent : colors.text} />
    </Pressable>
  );
}

const useStyles = themed((colors) => ({
  button: { height: 54, borderRadius: radius.md, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  small: { height: 46 },
  main: { backgroundColor: colors.primary },
  quiet: { borderWidth: 1, borderColor: colors.borderStrong },
  dim: { opacity: 0.75 },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hidden: { opacity: 0 },
  off: { opacity: 0.35 },
  label: { fontSize: 16, fontWeight: '600' },
  smallLabel: { fontSize: 15 },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
}));
