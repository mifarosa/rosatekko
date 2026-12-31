import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Card, Suit } from '../engine/types';
import { kindNames } from '../strings';
import { Glyph, GlyphName } from './Glyph';
import { Label } from './Label';
import { colors, suitColors } from './theme';

export const CARD_RATIO = 1.45;
const NAME_MIN_WIDTH = 92;

interface Props {
  card: Card;
  width: number;
  /** Suit picked for a suitless card once it is on a door. */
  chosenSuit?: Suit;
}

const cornerText = (card: Card): string | null => {
  if (card.value !== null) return String(card.value);
  if (card.kind === 'cousins') return '+2';
  return null;
};

/** A paper card with an arched door on it; whatever stands in the doorway is the guest. */
export const CardFace = memo(function CardFace({ card, width, chosenSuit }: Props) {
  const suit = card.suit ?? chosenSuit ?? null;
  const tint = suit ? suitColors[suit] : colors.ink;
  const glyph: GlyphName = card.kind === 'number' ? (card.suit as Suit) : card.kind;
  const corner = cornerText(card);
  const badge: GlyphName | null = corner && card.kind === 'number' ? null : suit;
  const height = width * CARD_RATIO;
  const special = card.kind !== 'number';

  return (
    <View style={[styles.card, { width, height, borderRadius: width * 0.11 }]}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 145">
        <Path fill={tint} d="M14 139V88a36 36 0 0 1 72 0v51z" />
        <Path fill="none" stroke={special ? colors.brass : colors.paper} strokeOpacity={special ? 1 : 0.45} strokeWidth={2.5} d="M20 139V88a30 30 0 0 1 60 0v51" />
        <Circle fill={colors.brass} cx={74} cy={112} r={3} />
        <Rect fill={colors.brassDark} x={10} y={136.5} width={80} height={3.5} rx={1.7} />
      </Svg>
      <View style={[styles.corner, { left: width * 0.09, top: width * 0.05 }]}>
        {corner ? (
          <Label display allowFontScaling={false} style={{ color: tint, fontSize: width * 0.46, lineHeight: width * 0.48 }}>
            {corner}
          </Label>
        ) : (
          <View style={{ marginTop: width * 0.05 }}>
            <Glyph name={glyph} size={width * 0.34} color={tint} cut={colors.paper} />
          </View>
        )}
      </View>
      {badge && (
        <View style={[styles.corner, { right: width * 0.08, top: width * 0.1 }]}>
          <Glyph name={badge} size={width * 0.26} color={tint} cut={colors.paper} />
        </View>
      )}
      <View style={[styles.guest, { top: height * 0.47 }]}>
        <Glyph name={glyph} size={width * 0.42} color={colors.paper} cut={tint} />
        {special && width >= NAME_MIN_WIDTH && (
          <Label display allowFontScaling={false} numberOfLines={1} style={{ color: colors.paper, fontSize: width * 0.15, lineHeight: width * 0.18, marginTop: width * 0.03 }}>
            {kindNames[card.kind as Exclude<Card['kind'], 'number'>]}
          </Label>
        )}
      </View>
    </View>
  );
});

/** Card back: a closed door seen from the landing, peephole and letterbox included. */
export const CardBack = memo(function CardBack({ width }: { width: number }) {
  return (
    <View style={[styles.card, { width, height: width * CARD_RATIO, borderRadius: width * 0.11 }]}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 145">
        <Rect fill={colors.door} x={7} y={7} width={86} height={131} rx={6} />
        <Rect fill="none" stroke={colors.doorShade} strokeWidth={3} x={19} y={19} width={62} height={46} rx={3} />
        <Rect fill="none" stroke={colors.doorShade} strokeWidth={3} x={19} y={80} width={62} height={46} rx={3} />
        <Circle fill={colors.brass} cx={50} cy={42} r={10} />
        <Circle fill={colors.ink} cx={50} cy={42} r={5.5} />
        <Circle fill={colors.paper} cx={48} cy={40} r={1.6} />
        <Rect fill={colors.brass} x={33} y={96} width={34} height={12} rx={3} />
        <Rect fill={colors.ink} x={38} y={100.5} width={24} height={3} rx={1.5} />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: 'rgba(37,27,51,0.28)',
    overflow: 'hidden',
  },
  corner: { position: 'absolute' },
  guest: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
