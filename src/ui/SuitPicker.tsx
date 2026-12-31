import { Pressable, StyleSheet, View } from 'react-native';
import { SUITS, Suit, Tile } from '../engine/types';
import { suitNames } from '../strings';
import { Glyph } from './Glyph';
import { Label } from './Label';
import { Sheet } from './Sheet';
import { colors, suitColors } from './theme';

interface Props {
  tile: Tile;
  hand: readonly Tile[];
  onPick: (suit: Suit) => void;
  onCancel: () => void;
}

export function SuitPicker({ tile, hand, onPick, onCancel }: Props) {
  return (
    <Sheet onCancel={onCancel}>
      <Label display accessibilityRole="header" style={styles.title}>Yeni rengi seç</Label>
      <View style={styles.row}>
        {SUITS.map((suit) => {
          const held = hand.filter((c) => c.suit === suit && c.id !== tile.id).length;
          return (
            <Pressable
              key={suit}
              accessibilityRole="button"
              accessibilityLabel={`${suitNames[suit]}, elinde ${held} taş var`}
              onPress={() => onPick(suit)}
              style={({ pressed }) => [styles.suit, { backgroundColor: suitColors[suit] }, pressed && styles.pressed]}
            >
              <Glyph name={suit} size={42} color={colors.ivory} cut={suitColors[suit]} />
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
  name: { color: colors.ivory, fontSize: 16 },
  held: { color: colors.ivory, fontSize: 14 },
});
