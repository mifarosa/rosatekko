import { StyleSheet, View } from 'react-native';
import { handPoints } from '../engine/deck';
import { isMatchOver, MatchLength, matchWinner } from '../engine/match';
import { GameState } from '../engine/types';
import { seatName } from '../strings';
import { BrassButton } from './Buttons';
import { Label } from './Label';
import { Sheet } from './Sheet';
import { colors } from './theme';

interface Props {
  state: GameState;
  length: MatchLength;
  onNext: () => void;
  onLeave: () => void;
}

function headline(winner: number, matchOver: boolean, length: MatchLength): string {
  if (length === 'long' && matchOver) return winner === 0 ? 'Oyunu sen kazandın!' : `Oyunu ${seatName(winner)} kazandı`;
  return winner === 0 ? 'Evi ilk sen boşalttın!' : `Evi ilk ${seatName(winner)} boşalttı`;
}

export function RoundResult({ state, length, onNext, onLeave }: Props) {
  const matchOver = isMatchOver(state, length);
  const winner = matchOver && length === 'long' ? matchWinner(state) : (state.winner as number);
  const long = length === 'long';
  const rows = state.seats
    .map((seat, index) => ({ index, left: seat.hand.length, penalty: handPoints(seat.hand), total: seat.score }))
    .sort((a, b) => (long ? a.total - b.total : a.left - b.left));

  return (
    <Sheet delay={650}>
      <Label display accessibilityRole="header" style={styles.title}>{headline(winner, matchOver, length)}</Label>
      <View>
        {rows.map((row) => (
          <View key={row.index} style={styles.row}>
            <Label bold style={styles.name}>{seatName(row.index)}</Label>
            <Label>{row.left === 0 ? 'Evi boş' : `${row.left} misafir kaldı`}</Label>
            {long && <Label bold style={styles.score}>{row.penalty > 0 ? `+${row.penalty}, toplam ${row.total}` : `Toplam ${row.total}`}</Label>}
          </View>
        ))}
      </View>
      <BrassButton text={matchOver ? 'Bir daha oyna' : 'Sonraki el'} onPress={onNext} />
      <BrassButton quiet text="Ana ekrana dön" onPress={onLeave} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 38, lineHeight: 42 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    borderBottomWidth: 1,
    borderColor: colors.steelDark,
  },
  name: { flex: 1, fontSize: 18 },
  score: { minWidth: 112, textAlign: 'right' },
});
