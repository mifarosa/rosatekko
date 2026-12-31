import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { Card, SUITS } from '../engine/types';
import { cardName } from '../strings';
import { CARD_RATIO, CardFace } from './CardFace';
import { center, handSlots, PLAYABLE_LIFT, Point, TableLayout } from './layout';
import { useGlide } from './MovingCard';
import { colors } from './theme';

const KIND_ORDER = ['number', 'lock', 'cousins', 'draft', 'janitor', 'goldday'] as const;

export function sortHand(hand: readonly Card[]): Card[] {
  const rank = (c: Card) =>
    (c.suit ? SUITS.indexOf(c.suit) : SUITS.length) * 1000 + KIND_ORDER.indexOf(c.kind) * 100 + (c.value ?? 0);
  return [...hand].sort((a, b) => rank(a) - rank(b) || a.id - b.id);
}

interface Props {
  cards: readonly Card[];
  layout: TableLayout;
  /** Ids that can be played right now; empty while waiting. */
  playable: ReadonlySet<number>;
  myTurn: boolean;
  selectedId: number | null;
  onPress: (card: Card) => void;
}

export function Hand({ cards, layout, playable, myTurn, selectedId, onPress }: Props) {
  const slots = handSlots(layout, cards.length);
  return cards.map((card, i) => (
    <HandCard
      key={card.id}
      card={card}
      index={i}
      slot={slots[i]}
      entry={center(layout.deck)}
      width={layout.cardWidth}
      playable={playable.has(card.id)}
      dimmed={myTurn && !playable.has(card.id)}
      selected={selectedId === card.id}
      onPress={onPress}
    />
  ));
}

function HandCard({ card, index, slot, entry, width, playable, dimmed, selected, onPress }: {
  card: Card;
  index: number;
  slot: Point;
  entry: Point;
  width: number;
  playable: boolean;
  dimmed: boolean;
  selected: boolean;
  onPress: (card: Card) => void;
}) {
  const [dealDelay] = useState(index * 35);
  const lift = selected ? PLAYABLE_LIFT * 1.8 : playable ? PLAYABLE_LIFT : 0;
  const glide = useGlide({ x: slot.x, y: slot.y - lift }, entry, dealDelay);
  return (
    <Animated.View style={[styles.card, glide]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={cardName(card)}
        accessibilityHint={playable ? 'Oynamak için dokun' : undefined}
        accessibilityState={{ disabled: !playable, selected }}
        disabled={!playable}
        onPress={() => onPress(card)}
        style={[{ width, height: width * CARD_RATIO, borderRadius: width * 0.11 }, selected && styles.selected]}
      >
        <CardFace card={card} width={width} />
        {dimmed && <Animated.View style={[styles.dim, { borderRadius: width * 0.11 }]} />}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute', left: 0, top: 0 },
  selected: { outlineWidth: 4, outlineColor: colors.brass, outlineStyle: 'solid' },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(201,195,188,0.62)' },
});
