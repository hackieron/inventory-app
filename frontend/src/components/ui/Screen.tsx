import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Image, Platform, Pressable, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OBJECTS, type ObjectKind } from '@/constants/objects';
import { COLUMN_WIDTH, radius, spacing } from '@/constants/theme';
import { themed } from '@/hooks/use-palette';
import { Button } from './Button';
import { Text } from './Text';

/** The web has no native driver; asking for it only prints a warning. */
export const NATIVE_DRIVER = Platform.OS !== 'web';

/** The width the app draws in: the phone, or the centred column on a wide window. */
export function useColumnWidth() {
  return Math.min(useWindowDimensions().width, COLUMN_WIDTH);
}

/** Room above a screen's first line, also where the phone reports none. */
export function useTopSpace() {
  return Math.max(useSafeAreaInsets().top, spacing.sm) + spacing.sm;
}

export function ScreenHeader({ title, children }: { title: string; children?: ReactNode }) {
  const styles = useStyles();
  const top = useTopSpace();
  return (
    <View style={[styles.header, { paddingTop: top }]}>
      <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>{title}</Text>
      <View style={styles.actions}>{children}</View>
    </View>
  );
}

export function SectionHeader({ title, note }: { title: string; note?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header" numberOfLines={1}>{title}</Text>
      {!!note && <Text style={styles.sectionNote}>{note}</Text>}
    </View>
  );
}

/** Lifts its content into place once. Still when the phone asks for less motion. */
export function Rise({ children, delay = 0, from = 10, style }: { children: ReactNode; delay?: number; from?: number; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(still ? 1 : 0));

  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: 1, duration: still ? 0 : 260, delay: still ? 0 : delay, useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [progress, delay, still]);

  return (
    <Animated.View style={[style, { opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Rows that are on their way. */
export function Skeleton({ rows = 3 }: { rows?: number }) {
  const styles = useStyles();
  const still = useReducedMotion();
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (still) return;
    const step = (toValue: number) => Animated.timing(pulse, { toValue, duration: 700, useNativeDriver: NATIVE_DRIVER });
    const loop = Animated.loop(Animated.sequence([step(0.5), step(1)]));
    loop.start();
    return () => loop.stop();
  }, [pulse, still]);

  return (
    <Animated.View style={[styles.skeleton, { opacity: pulse }]} accessibilityLabel="Loading" accessibilityRole="progressbar">
      {Array.from({ length: rows }, (_, index) => (
        <View key={index} style={styles.bone}>
          <View style={styles.boneTile} />
          <View style={styles.boneCopy}>
            <View style={[styles.boneLine, { width: '56%' }]} />
            <View style={[styles.boneLine, { width: '38%' }]} />
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

type NoticeProps = { object?: ObjectKind; title: string; text?: string; action?: string; onAction?: () => void; small?: boolean };

/** One shape for "nothing here" and "that did not work": an object, what happened, what to do. */
export function Notice({ object = 'box', title, text, action, onAction, small }: NoticeProps) {
  const styles = useStyles();
  return (
    <View style={[styles.notice, small && styles.noticeSmall]}>
      <Image source={OBJECTS[object].still} style={small ? styles.noticeObjectSmall : styles.noticeObject} accessible={false} />
      <Text style={styles.noticeTitle}>{title}</Text>
      {!!text && <Text style={styles.noticeText}>{text}</Text>}
      {!!action && !!onAction && <Button label={action} onPress={onAction} small style={styles.noticeButton} />}
    </View>
  );
}

/** Two or more views of the same thing. */
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.segments} accessibilityRole="tablist">
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable key={option.value} onPress={() => onChange(option.value)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[styles.segment, on && styles.segmentOn]}>
            <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A choice in a row of choices. */
export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.chip, on && styles.chipOn]}>
      <Text style={[styles.chipText, on && styles.chipTextOn]} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

/** The button that stays at the foot of a screen. */
export function Footer({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>{children}</View>;
}

const useStyles = themed((colors) => ({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 44, paddingHorizontal: spacing.screen, paddingBottom: 12 },
  title: { flexShrink: 1, fontSize: 28, lineHeight: 44, fontWeight: '800', letterSpacing: -0.6 },
  actions: { flexDirection: 'row', gap: 10, minHeight: 44 },
  section: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 12 },
  sectionTitle: { flexShrink: 1, fontSize: 18, fontWeight: '600' },
  sectionNote: { flexShrink: 0, color: colors.textMuted, fontSize: 14 },
  skeleton: { gap: 10 },
  bone: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 8, borderRadius: 16, backgroundColor: colors.surface },
  boneTile: { width: 64, height: 64, borderRadius: 12, backgroundColor: colors.tile },
  boneCopy: { flex: 1, gap: 10 },
  boneLine: { height: 11, borderRadius: 4, backgroundColor: colors.tile },
  notice: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20 },
  noticeSmall: { paddingVertical: 18, borderRadius: 16, backgroundColor: colors.surface },
  noticeObject: { width: 150, height: 150 },
  noticeObjectSmall: { width: 92, height: 92 },
  noticeTitle: { fontSize: 16, fontWeight: '600', textAlign: 'center', marginTop: 6 },
  noticeText: { color: colors.textMuted, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 6, maxWidth: 300 },
  noticeButton: { marginTop: 16, minWidth: 150 },
  segments: { flexDirection: 'row', padding: 4, borderRadius: radius.md, backgroundColor: colors.surface },
  segment: { flex: 1, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.track },
  segmentText: { color: colors.textMuted, fontSize: 14, fontWeight: '500' },
  segmentTextOn: { color: colors.text, fontWeight: '600' },
  chip: { height: 44, maxWidth: 240, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, fontWeight: '500' },
  chipTextOn: { color: colors.onPrimary, fontWeight: '600' },
  footer: { paddingHorizontal: spacing.screen, paddingTop: 12, backgroundColor: colors.bg },
}));
