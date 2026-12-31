import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SUITS, Tile } from '../engine/types';
import { tileName } from '../strings';
import { center, PLAYABLE_LIFT, Point, rackSlots, TableLayout } from './layout';
import { useGlide } from './MovingTile';
import { colors } from './theme';
import { TILE_RATIO, TileFace } from './TileFace';

const KIND_ORDER = ['number', 'spoon', 'kibitz', 'handoff', 'okey', 'teas'] as const;

export function sortHand(hand: readonly Tile[]): Tile[] {
  const rank = (t: Tile) =>
    (t.suit ? SUITS.indexOf(t.suit) : SUITS.length) * 1000 + KIND_ORDER.indexOf(t.kind) * 100 + (t.value ?? 0);
  return [...hand].sort((a, b) => rank(a) - rank(b) || a.id - b.id);
}

interface Props {
  tiles: readonly Tile[];
  layout: TableLayout;
  /** Ids that can be played right now; empty while waiting. */
  playable: ReadonlySet<number>;
  myTurn: boolean;
  selectedId: number | null;
  onPress: (tile: Tile) => void;
}

/** The player's tiles, standing on the rack. */
export function Hand({ tiles, layout, playable, myTurn, selectedId, onPress }: Props) {
  const slots = rackSlots(layout, tiles.length);
  return tiles.map((tile, i) => (
    <HandTile
      key={tile.id}
      tile={tile}
      index={i}
      slot={slots[i]}
      entry={center(layout.stock)}
      width={layout.tileWidth}
      playable={playable.has(tile.id)}
      dimmed={myTurn && !playable.has(tile.id)}
      selected={selectedId === tile.id}
      onPress={onPress}
    />
  ));
}

function HandTile({ tile, index, slot, entry, width, playable, dimmed, selected, onPress }: {
  tile: Tile;
  index: number;
  slot: Point;
  entry: Point;
  width: number;
  playable: boolean;
  dimmed: boolean;
  selected: boolean;
  onPress: (tile: Tile) => void;
}) {
  const [dealDelay] = useState(index * 35);
  const lift = selected ? PLAYABLE_LIFT * 2 : playable ? PLAYABLE_LIFT : 0;
  const glide = useGlide({ x: slot.x, y: slot.y - lift }, entry, dealDelay);
  const radius = width * 0.13;
  return (
    <Animated.View style={[styles.tile, glide]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={tileName(tile)}
        accessibilityHint={playable ? 'Atmak için dokun' : undefined}
        accessibilityState={{ disabled: !playable, selected }}
        disabled={!playable}
        onPress={() => onPress(tile)}
        style={[{ width, height: width * TILE_RATIO, borderRadius: radius }, selected && styles.selected]}
      >
        <TileFace tile={tile} width={width} />
        {dimmed && <View style={[styles.dim, { borderRadius: radius }]} />}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: { position: 'absolute', left: 0, top: 0 },
  selected: { outlineWidth: 4, outlineColor: colors.ivory, outlineStyle: 'solid', outlineOffset: 1 },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(99,53,26,0.5)' },
});
