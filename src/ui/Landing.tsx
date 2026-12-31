import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from './theme';

interface Props {
  width: number;
  height: number;
  floorY: number;
  /** Height where the glossy oil paint takes over from the pale wall. */
  paintY: number;
}

/** Deterministic terrazzo chips, so the floor never shimmers between renders. */
function chips(width: number, top: number, height: number) {
  const out: { d: string; color: string }[] = [];
  let seed = 11;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const count = Math.min(150, Math.round((width * height) / 1500));
  for (let i = 0; i < count; i++) {
    const x = next() * width;
    const y = top + 8 + next() * (height - 8);
    const size = 2 + next() * 4;
    const points = [0, 1, 2, 3].map((k) => {
      const angle = (k / 4) * Math.PI * 2 + next();
      return `${(x + Math.cos(angle) * size).toFixed(1)} ${(y + Math.sin(angle) * size * 0.7).toFixed(1)}`;
    });
    out.push({ d: `M${points.join('L')}z`, color: colors.floorSpeck[Math.floor(next() * colors.floorSpeck.length)] });
  }
  return out;
}

/** The apartment landing every screen stands on. */
export const Landing = memo(function Landing({ width, height, floorY, paintY }: Props) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height}>
        <Rect width={width} height={paintY} fill={colors.wall} />
        <Rect y={paintY} width={width} height={Math.max(0, floorY - paintY)} fill={colors.paint} />
        <Rect y={paintY - 3} width={width} height={6} fill={colors.paintEdge} />
        <Rect y={floorY} width={width} height={Math.max(0, height - floorY)} fill={colors.floor} />
        {chips(width, floorY, height - floorY).map((chip, i) => (
          <Path key={i} d={chip.d} fill={chip.color} opacity={0.55} />
        ))}
        <Rect y={floorY - 7} width={width} height={9} fill={colors.paintEdge} />
      </Svg>
    </View>
  );
});
