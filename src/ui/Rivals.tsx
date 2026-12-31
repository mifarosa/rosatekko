import { StyleSheet, View } from 'react-native';
import { GameState } from '../engine/types';
import { neighbours } from '../strings';
import { Face } from './Face';
import { Glyph } from './Glyph';
import { Label } from './Label';
import { Rect } from './layout';
import { colors } from './theme';

const FACE = 60;
const FACE_WITH_SCORE = 52;

export function Rivals({ state, box, showScore }: { state: GameState; box: Rect; showScore: boolean }) {
  return (
    <View style={[styles.row, { left: box.x, top: box.y, width: box.width, height: box.height }]}>
      {state.seats.slice(1).map((seat, i) => {
        const { name, face } = neighbours[i];
        const count = seat.hand.length;
        const active = state.turn === i + 1 && state.phase !== 'over';
        const lastCard = count === 1 && state.bellOwedBy !== i + 1;
        return (
          <View key={face} style={styles.seat} accessible accessibilityLabel={`${name}, ${count} kart${showScore ? `, ${seat.score} ceza` : ''}${active ? ', sıra onda' : ''}`}>
            <View>
              <Face face={face} size={showScore ? FACE_WITH_SCORE : FACE} active={active} />
              <View style={[styles.count, lastCard && styles.countLast]}>
                {lastCard && <Glyph name="bell" size={14} color={colors.paper} cut={colors.danger} />}
                <Label display allowFontScaling={false} style={styles.countText}>{count}</Label>
              </View>
            </View>
            <Label bold numberOfLines={1} style={styles.name}>{name}</Label>
            {showScore && <Label numberOfLines={1} style={styles.score}>{`Ceza ${seat.score}`}</Label>}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', flexDirection: 'row' },
  seat: { flex: 1, alignItems: 'center', gap: 2 },
  count: {
    position: 'absolute',
    right: -14,
    bottom: -2,
    minWidth: 30,
    height: 28,
    paddingHorizontal: 6,
    borderRadius: 6,
    flexDirection: 'row',
    gap: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.plate,
    borderWidth: 2,
    borderColor: colors.paper,
  },
  countLast: { backgroundColor: colors.danger },
  countText: { color: colors.paper, fontSize: 21, lineHeight: 24 },
  name: { fontSize: 15, lineHeight: 18 },
  score: { fontSize: 14, lineHeight: 16 },
});
