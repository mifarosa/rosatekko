import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from './theme';

interface Props {
  width: number;
  height: number;
  tableY: number;
  /** Centre and radius of the star woven into the baize, if there is room for one. */
  motif?: { x: number; y: number; radius: number };
}

const STAR = 'M12 .8l3.3 3.3h4.6v4.6L23.2 12l-3.3 3.3v4.6h-4.6L12 23.2l-3.3-3.3H4.1v-4.6L.8 12l3.3-3.3V4.1h4.6z';

/** Blue tea-house wall, the far edge of the table, and green baize down to the player. */
export const TableScene = memo(function TableScene({ width, height, tableY, motif }: Props) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height}>
        <Rect width={width} height={tableY} fill={colors.wall} />
        <Rect y={tableY - 34} width={width} height={34} fill={colors.wainscot} />
        <Rect y={tableY} width={width} height={height - tableY} fill={colors.felt} />
        {motif && [1, 0.88].map((ring) => (
          <Path
            key={ring}
            d={STAR}
            fill="none"
            stroke={colors.feltDark}
            strokeWidth={ring === 1 ? 0.5 : 0.2}
            transform={`translate(${motif.x} ${motif.y}) scale(${(motif.radius * ring) / 12}) translate(-12 -12)`}
          />
        ))}
      </Svg>
    </View>
  );
});

/** Drawn after the neighbours, so they sit behind the table. */
export const TableEdge = memo(function TableEdge({ width, tableY }: { width: number; tableY: number }) {
  return (
    <View pointerEvents="none" style={[styles.edge, { top: tableY - 5 }]}>
      <Svg width={width} height={18}>
        <Rect width={width} height={15} fill={colors.wood} />
        <Rect width={width} height={4} fill={colors.woodLight} />
        <Path stroke={colors.woodDark} strokeOpacity={0.35} strokeWidth={1.5} fill="none" d={`M0 9q${width / 4} -4 ${width / 2} 0t${width / 2} 0`} />
        <Rect y={15} width={width} height={3} fill={colors.feltDark} />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({ edge: { position: 'absolute', left: 0 } });
