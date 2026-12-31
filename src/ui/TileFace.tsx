import { memo, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Suit, SUITS, Tile } from '../engine/types';
import { kindNames } from '../strings';
import { Glyph } from './Glyph';
import { Label } from './Label';
import { colors, suitColors } from './theme';

export const TILE_RATIO = 1.36;
/** Special tiles spell out their name once there is room to read it. */
const NAME_MIN_WIDTH = 84;

/** Blank ivory block with a visible bottom edge. */
export function TileBody({ width, children }: { width: number; children?: ReactNode }) {
  const radius = width * 0.13;
  return (
    <View style={[styles.edge, { width, height: width * TILE_RATIO, borderRadius: radius }]}>
      <View style={[styles.top, { borderRadius: radius, marginBottom: Math.max(3, width * 0.055) }]}>{children}</View>
    </View>
  );
}

interface Props {
  tile: Tile;
  width: number;
  /** Colour picked for an okey or a round of teas once it is on the table. */
  chosenSuit?: Suit;
}

/** Top: the number, or what the tile does. Bottom: its colour, repeated as a symbol. */
export const TileFace = memo(function TileFace({ tile, width, chosenSuit }: Props) {
  const suit = tile.suit ?? chosenSuit ?? null;
  const tint = suit ? suitColors[suit] : colors.ink;
  const named = tile.kind !== 'number' && width >= NAME_MIN_WIDTH;
  return (
    <TileBody width={width}>
      <View style={[styles.upper, { height: width * (named ? 0.64 : 0.72) }]}>
        {tile.kind === 'number' ? (
          <Label display allowFontScaling={false} style={{ color: tint, fontSize: width * 0.8, lineHeight: width * 0.82 }}>
            {tile.value}
          </Label>
        ) : (
          <Glyph name={tile.kind} size={width * (tile.kind === 'kibitz' ? 0.44 : 0.56)} color={tint} cut={colors.ivory} />
        )}
        {tile.kind === 'kibitz' && (
          <Label display allowFontScaling={false} style={{ color: tint, fontSize: width * 0.4, lineHeight: width * 0.44 }}>+2</Label>
        )}
      </View>
      {tile.kind !== 'number' && named && (
        <Label display allowFontScaling={false} numberOfLines={1} style={{ color: colors.ink, fontSize: width * 0.17, lineHeight: width * 0.2 }}>
          {kindNames[tile.kind]}
        </Label>
      )}
      <View style={[styles.lower, { height: width * 0.36 }]}>
        {suit ? (
          <Glyph name={suit} size={width * 0.32} color={suitColors[suit]} cut={colors.ivory} />
        ) : (
          SUITS.map((s) => (
            <View key={s} style={{ width: width * 0.13, height: width * 0.13, borderRadius: width, backgroundColor: suitColors[s] }} />
          ))
        )}
      </View>
    </TileBody>
  );
});

/** Face-down tile: only an embossed star. */
export const TileBack = memo(function TileBack({ width }: { width: number }) {
  return (
    <TileBody width={width}>
      <Svg width={width * 0.6} height={width * 0.6} viewBox="0 0 24 24">
        <Path fill={colors.ivoryShade} fillRule="evenodd" d="M12 .8l3.3 3.3h4.6v4.6L23.2 12l-3.3 3.3v4.6h-4.6L12 23.2l-3.3-3.3H4.1v-4.6L.8 12l3.3-3.3V4.1h4.6zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z" />
      </Svg>
    </TileBody>
  );
});

const styles = StyleSheet.create({
  edge: { backgroundColor: colors.ivoryShade, borderWidth: 1, borderColor: 'rgba(42,29,23,0.35)', overflow: 'hidden' },
  top: { flex: 1, backgroundColor: colors.ivory, alignItems: 'center', justifyContent: 'center' },
  upper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  lower: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 },
});
