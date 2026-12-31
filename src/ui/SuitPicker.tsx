import { Pressable, StyleSheet, View } from 'react-native';
import { Card, SUITS, Suit } from '../engine/types';
import { suitNames } from '../strings';
import { Glyph } from './Glyph';
import { Label } from './Label';
import { Sheet } from './Sheet';
import { colors, suitColors } from './theme';

interface Props {
  card: Card;
  hand: readonly Card[];
  onPick: (suit: Suit) => void;
  onCancel: () => void;
}

export function SuitPicker({ card, hand, onPick, onCancel }: Props) {
  return (
    <Sheet onCancel={onCancel}>
      <Label display accessibilityRole="header" style={styles.title}>Kapının takımını seç</Label>
      <View style={styles.row}>
        {SUITS.map((suit) => {
          const held = hand.filter((c) => c.suit === suit && c.id !== card.id).length;
          return (
            <Pressable
              key={suit}
              accessibilityRole="button"
              accessibilityLabel={`${suitNames[suit]}, elinde ${held} kart var`}
              onPress={() => onPick(suit)}
              style={({ pressed }) => [styles.suit, { backgroundColor: suitColors[suit] }, pressed && styles.pressed]}
            >
              <Glyph name={suit} size={42} color={colors.paper} cut={suitColors[suit]} />
              <Label bold style={styles.name}>{suitNames[suit]}</Label>
              <Label bold style={styles.held}>{`Elinde ${held}`}</Label>
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 32, lineHeight: 36 },
  row: { flexDirection: 'row', gap: 10 },
  suit: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 16, borderRadius: 12 },
  pressed: { opacity: 0.8 },
  name: { color: colors.paper, fontSize: 16 },
  held: { color: colors.paper, fontSize: 14 },
});
