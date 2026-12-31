import { StyleSheet, View } from 'react-native';
import { GameState } from '../engine/types';
import { neighbours } from '../strings';
import { Face } from './Face';
import { Glyph } from './Glyph';
import { Label } from './Label';
import { FACE_HEIGHT, Rect } from './layout';
import { colors } from './theme';

/** Upper halves of the neighbours; the table edge is drawn over them. */
export function RivalFaces({ state, box }: { state: GameState; box: Rect }) {
  return (
    <View pointerEvents="none" style={[styles.row, { left: box.x, top: box.y, width: box.width, height: FACE_HEIGHT }]}>
      {state.seats.slice(1).map((_, i) => (
        <View key={neighbours[i].face} style={styles.seat}>
          <Face face={neighbours[i].face} active={state.turn === i + 1 && state.phase !== 'over'} />
        </View>
      ))}
    </View>
  );
}

/** Each neighbour's little rack, tile count and name, on the near side of the table edge. */
export function RivalRacks({ state, box, showScore }: { state: GameState; box: Rect; showScore: boolean }) {
  const slot = box.width / (state.seats.length - 1);
  const rackWidth = Math.min(112, slot - 14);
  const room = Math.floor((rackWidth - 44) / 9);
  return (
    <View pointerEvents="none" style={[styles.row, { left: box.x, top: box.y + FACE_HEIGHT - 8, width: box.width }]}>
      {state.seats.slice(1).map((seat, i) => {
        const { name, face } = neighbours[i];
        const count = seat.hand.length;
        const active = state.turn === i + 1 && state.phase !== 'over';
        const lastTile = count === 1 && state.knockOwedBy !== i + 1;
        return (
          <View key={face} style={styles.seat} accessible accessibilityLabel={`${name}, ${count} taş${showScore ? `, ${seat.score} ceza` : ''}${active ? ', sıra onda' : ''}`}>
            <View style={[styles.rack, { width: rackWidth }]}>
              <View style={styles.backs}>
                {Array.from({ length: Math.min(count, room) }, (_, k) => <View key={k} style={styles.back} />)}
              </View>
              <View style={[styles.count, lastTile && styles.countLast]}>
                {lastTile && <Glyph name="knock" size={15} color={colors.ivory} cut={colors.red} />}
                <Label display allowFontScaling={false} style={[styles.countText, lastTile && styles.countTextLast]}>{count}</Label>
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
  seat: { flex: 1, alignItems: 'center' },
  rack: {
    height: 30,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingLeft: 5,
    borderRadius: 5,
    backgroundColor: colors.woodDark,
    borderBottomWidth: 6,
    borderColor: colors.woodLight,
  },
  backs: { flexDirection: 'row', gap: 2 },
  back: { width: 7, height: 18, borderRadius: 1.5, backgroundColor: colors.ivory },
  count: {
    height: 30,
    minWidth: 34,
    marginBottom: -6,
    paddingHorizontal: 6,
    flexDirection: 'row',
    gap: 3,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
    backgroundColor: colors.ivory,
    borderWidth: 2,
    borderColor: colors.woodDark,
  },
  countLast: { backgroundColor: colors.red, borderColor: colors.ivory },
  countText: { fontSize: 22, lineHeight: 25 },
  countTextLast: { color: colors.ivory },
  name: { color: colors.ivory, fontSize: 15, lineHeight: 19, marginTop: 3 },
  score: { color: colors.ivory, fontSize: 14, lineHeight: 16 },
});
