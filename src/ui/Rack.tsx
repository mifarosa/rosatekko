import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Rect as Box } from './layout';
import { colors } from './theme';

export const RACK_LIP = 10;

/** Walnut rack with two shelves. Tiles stand between this and `RackLips`. */
export const RackBack = memo(function RackBack({ box }: { box: Box }) {
  const { width, height } = box;
  const half = height / 2;
  return (
    <View pointerEvents="none" style={[styles.free, { left: box.x, top: box.y }]}>
      <Svg width={width} height={height}>
        <Rect width={width} height={height} rx={10} fill={colors.woodDark} />
        <Rect x={6} y={5} width={width - 12} height={half - 7} rx={4} fill={colors.wood} />
        <Rect x={6} y={half + 3} width={width - 12} height={half - 8} rx={4} fill={colors.wood} />
        {[0.22, 0.48, 0.7].map((at) => (
          <Path key={at} stroke={colors.woodDark} strokeOpacity={0.35} strokeWidth={1.5} fill="none" d={grain(width, half, at)} />
        ))}
      </Svg>
    </View>
  );
});

const grain = (width: number, half: number, at: number) =>
  [0, half]
    .map((top) => `M10 ${top + half * at}q${width * 0.25} ${-8 + at * 14} ${width * 0.5} 0t${width * 0.5 - 20} 0`)
    .join('');

/** The front edge of each shelf, drawn over the feet of the tiles. */
export const RackLips = memo(function RackLips({ box }: { box: Box }) {
  return [box.y + box.height / 2 - RACK_LIP + 2, box.y + box.height - RACK_LIP].map((top) => (
    <View key={top} pointerEvents="none" style={[styles.free, styles.lip, { left: box.x, top, width: box.width }]} />
  ));
});

const styles = StyleSheet.create({
  free: { position: 'absolute' },
  lip: { height: RACK_LIP, borderRadius: 4, backgroundColor: colors.woodLight, borderBottomWidth: 3, borderColor: colors.woodDark },
});
