import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Rect } from 'react-native-svg';
import { DoorIndex } from '../engine/types';
import { doorNames } from '../strings';
import { Glyph } from './Glyph';
import { Rect as Box } from './layout';
import { Plate } from './Plate';
import { colors } from './theme';

interface Props {
  index: DoorIndex;
  box: Box;
  locked: boolean;
  /** The player is choosing a door and this one accepts the card. */
  inviting: boolean;
  onPress: () => void;
}

/** One of the two doors. The card on it is drawn by the table so it can fly in. */
export function DoorView({ index, box, locked, inviting, onPress }: Props) {
  const glow = useSharedValue(0);
  useEffect(() => {
    glow.value = inviting
      ? withSequence(withTiming(1, { duration: 120 }), withRepeat(withTiming(0.55, { duration: 520, easing: Easing.inOut(Easing.quad) }), -1, true))
      : withTiming(0, { duration: 120 });
  }, [glow, inviting]);
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
  const { width, height } = box;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${doorNames[index]}${locked ? ', kilitli' : ''}`}
      accessibilityState={{ disabled: !inviting }}
      disabled={!inviting}
      onPress={onPress}
      style={{ position: 'absolute', left: box.x, top: box.y, width, height }}
    >
      <Svg width={width} height={height}>
        <Rect width={width} height={height + 8} rx={8} fill={colors.paintEdge} />
        <Rect x={7} y={7} width={width - 14} height={height} rx={4} fill={colors.door} />
        <Rect x={17} y={40} width={width - 34} height={height - 54} rx={4} fill={colors.doorPanel} stroke={colors.doorShade} strokeWidth={2.5} />
        <Circle cx={index === 0 ? width - 13 : 13} cy={height * 0.56} r={5} fill={colors.brass} />
      </Svg>
      <Animated.View style={[styles.glow, glowStyle]} />
      <Plate text={locked ? 'Kilitli' : doorNames[index]} tone={locked ? 'red' : 'blue'} size={17} style={styles.plate} />
    </Pressable>
  );
}

/** Drawn above the door card while the door is locked. */
export function Padlock({ box }: { box: Box }) {
  return (
    <View pointerEvents="none" style={[styles.padlock, { left: box.x + box.width / 2 - 30, top: box.y + box.height / 2 - 16 }]}>
      <Glyph name="lock" size={36} color={colors.ink} cut={colors.brass} />
    </View>
  );
}

const styles = StyleSheet.create({
  plate: { position: 'absolute', top: 5 },
  glow: { ...StyleSheet.absoluteFill, borderWidth: 7, borderRadius: 10, borderColor: colors.brass },
  padlock: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brass,
    borderWidth: 3,
    borderColor: colors.ink,
  },
});
