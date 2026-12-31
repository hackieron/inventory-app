import { useRef, useState } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Icon } from '@/components/ui/Icon';
import { Rise, useColumnWidth } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { OBJECTS, SPIN, type ObjectKind } from '@/constants/objects';
import { themed, useColors } from '@/hooks/use-palette';

/** Drag this far for one of the 24 turns. */
const STEP = 11;

type Props = {
  kind: ObjectKind;
  name: string;
  /** The person's own photo wins over the object. */
  photo?: { uri: string; headers?: Record<string, string> } | null;
  height: number;
};

export default function Spotlight({ kind, name, photo, height }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const width = useColumnWidth();
  const [broken, setBroken] = useState<string | null>(null);

  if (photo && photo.uri !== broken) {
    return (
      <View style={{ height }}>
        <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" transition={180} cachePolicy="memory-disk" accessibilityLabel={`Photo of ${name}`} onError={() => setBroken(photo.uri)} />
        <Svg width={width} height={height} style={styles.over}>
          <Defs>
            <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.bg} stopOpacity={0.55} />
              <Stop offset="0.3" stopColor={colors.bg} stopOpacity={0} />
              <Stop offset="0.72" stopColor={colors.bg} stopOpacity={0} />
              <Stop offset="1" stopColor={colors.bg} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width={width} height={height} fill="url(#fade)" />
        </Svg>
      </View>
    );
  }

  return (
    <View style={{ height }}>
      <Svg width={width} height={height} style={styles.over}>
        <Defs>
          <RadialGradient id="light">
            <Stop offset="0" stopColor={colors.glow} />
            <Stop offset="0.55" stopColor={colors.glowEdge} />
            <Stop offset="1" stopColor={colors.bg} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={width / 2} cy={height * 0.53} rx={width * 0.56} ry={height * 0.46} fill="url(#light)" />
      </Svg>
      <Turntable key={kind} kind={kind} name={name} size={height * 0.92} />
    </View>
  );
}

/** The object, turned by dragging sideways. Up and down still scrolls the page. */
function Turntable({ kind, name, size }: { kind: ObjectKind; name: string; size: number }) {
  const colors = useColors();
  const styles = useStyles();
  const [turn, setTurn] = useState(0);
  const [touched, setTouched] = useState(false);
  const from = useRef({ x: 0, y: 0, turn: 0 });

  const begin = (event: GestureResponderEvent) => {
    from.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY, turn };
    return false;
  };
  const sideways = (event: GestureResponderEvent) => {
    const dx = Math.abs(event.nativeEvent.pageX - from.current.x);
    return dx > 5 && dx > Math.abs(event.nativeEvent.pageY - from.current.y);
  };
  const wrap = (value: number) => ((value % SPIN.turns) + SPIN.turns) % SPIN.turns;
  const drag = (event: GestureResponderEvent) => {
    setTouched(true);
    setTurn(wrap(from.current.turn + Math.round((event.nativeEvent.pageX - from.current.x) / STEP)));
  };

  return (
    <View
      style={[styles.stage, TURN_BY_HAND]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${name}, shown in 3D`}
      accessibilityHint="Turns the object"
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => setTurn((value) => wrap(value + (event.nativeEvent.actionName === 'increment' ? 3 : -3)))}
      onStartShouldSetResponderCapture={begin}
      onMoveShouldSetResponder={sideways}
      onResponderTerminationRequest={() => false}
      onResponderMove={drag}
    >
      <Rise from={16}>
        <View style={{ width: size, height: size, overflow: 'hidden' }} pointerEvents="none">
          <Image
            source={OBJECTS[kind].spin}
            contentFit="fill"
            style={{
              width: size * SPIN.across,
              height: size * SPIN.down,
              transform: [{ translateX: -(turn % SPIN.across) * size }, { translateY: -Math.floor(turn / SPIN.across) * size }],
            }}
          />
        </View>
      </Rise>
      {!touched && (
        <View style={styles.hint} pointerEvents="none">
          <Icon name="turn" size={18} color={colors.textMuted} />
          <Text style={styles.hintText}>Drag to turn</Text>
        </View>
      )}
    </View>
  );
}

/** Web only: the browser keeps vertical scrolling and does not start a text selection. */
const TURN_BY_HAND = { touchAction: 'pan-y', userSelect: 'none', cursor: 'grab' } as object;

const useStyles = themed((colors) => ({
  over: { position: 'absolute', left: 0, top: 0 },
  stage: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  hint: { position: 'absolute', bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  hintText: { color: colors.textMuted, fontSize: 13 },
}));
