import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { CornerIndex } from '../engine/types';
import { cornerNames } from '../strings';
import { Label } from './Label';
import { cornerTileCenter, CORNER_LABEL, Rect } from './layout';
import { colors } from './theme';

interface Props {
  index: CornerIndex;
  box: Rect;
  closed: boolean;
  /** The player is choosing a corner and this one accepts the tile. */
  inviting: boolean;
  onPress: () => void;
}

/** One of the two throwing corners. The tile on it is drawn by the table so it can fly in. */
export function Corner({ index, box, closed, inviting, onPress }: Props) {
  const glow = useSharedValue(0);
  useEffect(() => {
    glow.value = inviting
      ? withSequence(withTiming(1, { duration: 120 }), withRepeat(withTiming(0.45, { duration: 520, easing: Easing.inOut(Easing.quad) }), -1, true))
      : withTiming(0, { duration: 120 });
  }, [glow, inviting]);
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${cornerNames[index]}${closed ? ', kapalı' : ''}`}
      accessibilityState={{ disabled: !inviting }}
      disabled={!inviting}
      onPress={onPress}
      style={{ position: 'absolute', left: box.x, top: box.y, width: box.width, height: box.height }}
    >
      <View style={[styles.label, closed && styles.labelClosed]}>
        <Label display allowFontScaling={false} style={styles.labelText}>{closed ? 'Kapalı' : cornerNames[index]}</Label>
      </View>
      <View style={styles.tray}>
        <Animated.View style={[styles.glow, glowStyle]} />
      </View>
    </Pressable>
  );
}

/** A teaspoon laid across the top of the corner while it is closed; colour and name stay readable. */
export function SpoonAcross({ box }: { box: Rect }) {
  const at = cornerTileCenter(box);
  const y = at.y - box.height * 0.17;
  const width = box.width * 1.02;
  const height = width * 0.26;
  return (
    <Animated.View entering={ZoomIn.duration(220)} style={[styles.spoon, { left: at.x - width / 2, top: y - height / 2 }]} pointerEvents="none">
      <Svg style={styles.tilted} width={width} height={height} viewBox="0 0 120 31">
        <Path fill={colors.steel} stroke={colors.ink} strokeWidth={2} strokeLinejoin="round" d="M36 13l66-3c6-3 16-1 16 5.5S108 24 102 21l-66-3z" />
        <Ellipse cx={21} cy={15.5} rx={19} ry={13} fill={colors.steel} stroke={colors.ink} strokeWidth={2} />
        <Ellipse cx={21} cy={16.5} rx={13} ry={8} fill={colors.steelDark} opacity={0.55} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  label: { height: CORNER_LABEL - 4, marginBottom: 4, paddingHorizontal: 10, borderRadius: 5, alignSelf: 'center', justifyContent: 'center' },
  labelClosed: { backgroundColor: colors.red },
  labelText: { color: colors.ivory, fontSize: 21, lineHeight: 24 },
  tray: { flex: 1, borderRadius: 14, backgroundColor: colors.feltDark, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.feltLine },
  glow: { ...StyleSheet.absoluteFill, margin: -2, borderWidth: 5, borderRadius: 14, borderColor: colors.ivory },
  spoon: { position: 'absolute' },
  tilted: { transform: [{ rotate: '-14deg' }] },
});
