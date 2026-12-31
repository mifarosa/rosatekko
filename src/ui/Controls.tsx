import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { CARD_RATIO, CardBack } from './CardFace';
import { Glyph } from './Glyph';
import { Label } from './Label';
import { TableLayout } from './layout';
import { colors } from './theme';

interface Props {
  layout: TableLayout;
  message: string;
  deckCount: number;
  canDraw: boolean;
  /** Nothing in the hand fits, so the stairs should catch the eye. */
  urgeDraw: boolean;
  passText: string | null;
  bell: boolean;
  onDraw: () => void;
  onPass: () => void;
  onBell: () => void;
}

/** The strip between doors and hand: stairs to draw from, what happened, and the bell or pass button. */
export function Controls({ layout, message, deckCount, canDraw, urgeDraw, passText, bell, onDraw, onPass, onBell }: Props) {
  const { controls, deck } = layout;
  return (
    <View style={[styles.strip, { left: controls.x, top: controls.y, width: controls.width, height: controls.height }]}>
      <Nudge active={urgeDraw && canDraw}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Merdivenden misafir al, ${deckCount} kart var`}
          accessibilityState={{ disabled: !canDraw }}
          disabled={!canDraw}
          onPress={onDraw}
          hitSlop={8}
        >
          <View style={[styles.under, { width: deck.width, height: deck.width * CARD_RATIO }]} />
          <CardBack width={deck.width} />
          <View style={styles.badge}>
            <Label bold allowFontScaling={false} style={styles.badgeText}>{deckCount}</Label>
          </View>
        </Pressable>
      </Nudge>
      <View style={styles.message} accessibilityLiveRegion="polite">
        <Label bold numberOfLines={3} style={styles.messageText}>{message}</Label>
      </View>
      {bell ? (
        <Nudge active>
          <Pressable accessibilityRole="button" accessibilityLabel="Zili çal" onPress={onBell} hitSlop={10} style={styles.bell}>
            <Glyph name="bell" size={38} color={colors.ink} cut={colors.brass} />
          </Pressable>
        </Nudge>
      ) : (
        passText && (
          <Pressable accessibilityRole="button" onPress={onPass} hitSlop={8} style={({ pressed }) => [styles.pass, pressed && styles.passDown]}>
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
  strip: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 14 },
  under: { position: 'absolute', left: 4, top: 4, borderRadius: 5, backgroundColor: colors.doorShade },
  badge: {
    position: 'absolute',
    right: -10,
    top: -6,
    minWidth: 26,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  badgeText: { color: colors.paper, fontSize: 13, lineHeight: 16 },
  message: { flex: 1, justifyContent: 'center' },
  messageText: { fontSize: 17, lineHeight: 21 },
  bell: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brass,
    borderWidth: 4,
    borderColor: colors.brassDark,
  },
  pass: {
    minHeight: 48,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.paper,
    borderWidth: 2,
    borderColor: colors.ink,
  },
  passDown: { backgroundColor: colors.steel },
});
