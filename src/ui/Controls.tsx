import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Glyph } from './Glyph';
import { Label } from './Label';
import { CORNER_LABEL, Rect } from './layout';
import { colors } from './theme';
import { TileBack } from './TileFace';

interface StockProps {
  box: Rect;
  count: number;
  enabled: boolean;
  /** Nothing on the rack fits, so the stock should catch the eye. */
  urge: boolean;
  onPress: () => void;
}

const STACK = [8, 4, 0];

/** The face-down tiles in the middle of the table. */
export function Stock({ box, count, enabled, urge, onPress }: StockProps) {
  return (
    <View style={{ position: 'absolute', left: box.x, top: box.y - CORNER_LABEL, width: box.width }}>
      <Label display allowFontScaling={false} style={styles.stockLabel}>Orta</Label>
      <Nudge active={urge && enabled}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ortadan taş çek, ${count} taş var`}
          accessibilityState={{ disabled: !enabled }}
          disabled={!enabled}
          onPress={onPress}
          hitSlop={10}
          style={{ height: box.height + STACK[0] }}
        >
          {STACK.map((offset) => (
            <View key={offset} style={[styles.stacked, { top: offset }]}><TileBack width={box.width} /></View>
          ))}
          <View style={styles.badge}>
            <Label bold allowFontScaling={false} style={styles.badgeText}>{count}</Label>
          </View>
        </Pressable>
      </Nudge>
    </View>
  );
}

interface Props {
  box: Rect;
  message: string;
  passText: string | null;
  mustKnock: boolean;
  onPass: () => void;
  onKnock: () => void;
}

/** The strip above the rack: what happened, and the knock or pass button. */
export function Controls({ box, message, passText, mustKnock, onPass, onKnock }: Props) {
  return (
    <View style={[styles.strip, { left: box.x, top: box.y, width: box.width, height: box.height }]}>
      <View style={styles.message} accessibilityLiveRegion="polite">
        <Label bold numberOfLines={3} style={[styles.messageText, !mustKnock && !passText && styles.messageAlone]}>{message}</Label>
      </View>
      {mustKnock ? (
        <Nudge active>
          <Pressable accessibilityRole="button" onPress={onKnock} hitSlop={10} style={({ pressed }) => [styles.knock, pressed && styles.down]}>
            <Glyph name="knock" size={34} color={colors.ivory} cut={colors.red} />
            <Label bold style={styles.knockText}>Masaya vur</Label>
          </Pressable>
        </Nudge>
      ) : (
        passText && (
          <Pressable accessibilityRole="button" onPress={onPass} hitSlop={8} style={({ pressed }) => [styles.pass, pressed && styles.down]}>
            <Label bold>{passText}</Label>
          </Pressable>
        )
      )}
    </View>
  );
}

function Nudge({ active, children }: { active: boolean; children: React.ReactNode }) {
  const tilt = useSharedValue(0);
  useEffect(() => {
    if (active) {
      const swing = withSequence(withTiming(-5, { duration: 90 }), withTiming(5, { duration: 160 }), withTiming(0, { duration: 90 }), withTiming(0, { duration: 520 }));
      tilt.value = withRepeat(swing, -1);
    } else {
      cancelAnimation(tilt);
      tilt.value = withTiming(0, { duration: 80 });
    }
  }, [active, tilt]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.value}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  stockLabel: { height: CORNER_LABEL, textAlign: 'center', color: colors.ivory, fontSize: 21, lineHeight: 24 },
  stacked: { position: 'absolute', left: 0 },
  badge: {
    position: 'absolute',
    right: -8,
    top: -8,
    minWidth: 30,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  badgeText: { color: colors.ivory, fontSize: 13, lineHeight: 16 },
  strip: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4 },
  message: { flex: 1, justifyContent: 'center' },
  messageText: { color: colors.ivory, fontSize: 17, lineHeight: 21 },
  messageAlone: { textAlign: 'center' },
  knock: {
    height: 60,
    paddingHorizontal: 14,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: colors.red,
    borderBottomWidth: 5,
    borderColor: colors.redDark,
  },
  knockText: { color: colors.ivory, fontSize: 18 },
  pass: {
    minHeight: 48,
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.ivory,
    borderBottomWidth: 4,
    borderColor: colors.ivoryShade,
  },
  down: { opacity: 0.75 },
});
