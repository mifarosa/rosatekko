import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Suit } from '../engine/types';
import { SpecialKind } from '../strings';
import { colors, suitColors } from './theme';

export type GlyphName = Suit | SpecialKind | 'knock' | 'back';

interface Props {
  name: GlyphName;
  size: number;
  color: string;
  /** Colour behind the glyph, used for cut-out details. */
  cut: string;
}

/** Every pictogram in the game, drawn on a 24x24 grid. */
export function Glyph({ name, size, color, cut }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {shapes[name](color, cut)}
    </Svg>
  );
}

const line = (color: string, width = 2) =>
  ({ stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }) as const;

const SEEDS = [[12, 2.6, 20], [18.4, 5.4, 70], [21.2, 11.6, 100], [18.6, 18.2, 140], [12.4, 21.2, 10], [5.6, 18.6, 50], [2.8, 12.4, 80], [5.4, 5.6, 130]];

const shapes: Record<GlyphName, (color: string, cut: string) => React.ReactNode> = {
  // Tulip-shaped tea glass on its saucer.
  cay: (c, cut) => (
    <G>
      <Path fill={c} d="M6.8 1.5h10.4c.2 3-1.3 4.7-1.3 7 0 2.2 1.9 3.3 1.9 6 0 3-2 4.8-4.3 4.8h-3c-2.3 0-4.3-1.8-4.3-4.8 0-2.7 1.9-3.8 1.9-6 0-2.3-1.5-4-1.3-7z" />
      <Path fill={cut} d="M8.8 3.2h6.4c0 .8-.2 1.5-.4 2.2H9.2c-.2-.7-.4-1.4-.4-2.2z" />
      <Path {...line(cut, 1.3)} d="M8.5 14.2c0-1.2.5-2 1.1-2.9" />
      <Path fill={c} d="M3 20.3h18c-.6 1.7-2 2.5-4 2.5H7c-2 0-3.4-.8-4-2.5z" />
    </G>
  ),
  // Sesame ring.
  simit: (c, cut) => (
    <G>
      <Circle cx={12} cy={12} r={7.9} fill="none" stroke={c} strokeWidth={6.8} />
      {SEEDS.map(([x, y, turn]) => (
        <Ellipse key={turn} cx={x * 0.86 + 1.7} cy={y * 0.86 + 1.7} rx={1.3} ry={0.75} fill={cut} transform={`rotate(${turn} ${x * 0.86 + 1.7} ${y * 0.86 + 1.7})`} />
      ))}
    </G>
  ),
  // Blue glass eye bead.
  nazar: (c, cut) => (
    <G>
      <Circle cx={12} cy={12} r={11} fill={c} />
      <Circle cx={12} cy={13} r={7.2} fill={cut} />
      <Circle cx={12} cy={13.6} r={4.6} fill={c} />
      <Circle cx={10.6} cy={12.2} r={1.4} fill={cut} />
    </G>
  ),
  // Long-handled coffee pot.
  kahve: (c, cut) => (
    <G>
      <Path {...line(c, 2.8)} d="M14 11.2l8-5.6" />
      <Path fill={c} d="M2 8.2h13.6l-1.7 3.4c1.8 1.7 2.5 3.6 2.5 5.9 0 3.4-1.9 5.3-4.5 5.3H6c-2.6 0-4.5-1.9-4.5-5.3 0-2.3.8-4.2 2.5-5.9z" />
      <Path {...line(cut, 1.3)} d="M4.6 17c0-1.4.5-2.5 1.3-3.3" />
      <Path {...line(c, 1.7)} d="M6.5 5.4c-1.2-1.3 1.2-2.3 0-3.9M11 5.4c-1.2-1.3 1.2-2.3 0-3.9" />
    </G>
  ),
  // Laid across the glass, a teaspoon means "no more for me".
  spoon: (c, cut) => (
    <G transform="rotate(45 12 12)">
      <Ellipse cx={12} cy={3.2} rx={4.1} ry={5.6} fill={c} />
      <Path {...line(cut, 1.2)} d="M10 2.8c0-1.3.5-2.3 1.2-3" />
      <Path fill={c} d="M11 8h2l.5 11.5c.6.7 1 1.7 1 2.9 0 1.9-1 3.2-2.5 3.2s-2.5-1.3-2.5-3.2c0-1.2.4-2.2 1-2.9z" />
    </G>
  ),
  // Two onlookers leaning in.
  kibitz: (c, cut) => (
    <G>
      <Circle fill={c} cx={16.5} cy={7} r={3.6} />
      <Path fill={c} d="M10.5 20.5c0-5.5 2.4-8 6-8s6 2.5 6 8z" />
      <Circle fill={c} stroke={cut} strokeWidth={1.5} cx={8.2} cy={8.4} r={4.6} />
      <Path fill={c} stroke={cut} strokeWidth={1.5} d="M.8 23c0-6.2 2.9-9 7.4-9s7.4 2.8 7.4 9z" />
    </G>
  ),
  // One tile travelling round the table.
  handoff: (c) => (
    <G>
      <Rect fill={c} x={8.8} y={7.5} width={6.4} height={9} rx={1.3} />
      <Path {...line(c, 2.3)} d="M3.2 9.5A9.5 9.5 0 0 1 19 5.2" />
      <Path fill={c} d="M21.6 1.5l.3 7.2-6.5-2.7z" />
      <Path {...line(c, 2.3)} d="M20.8 14.5A9.5 9.5 0 0 1 5 18.8" />
      <Path fill={c} d="M2.4 22.5l-.3-7.2 6.5 2.7z" />
    </G>
  ),
  // Eight-point star in all four colours: this tile can be any of them.
  okey: (_, cut) => (
    <G>
      {(['cay', 'simit', 'nazar', 'kahve'] as const).map((suit, i) => (
        <G key={suit} transform={`rotate(${i * 90} 12 12)`}>
          <Path fill={suitColors[suit]} d="M12 12V.8l3.3 3.3h4.6v4.6L23.2 12z" />
        </G>
      ))}
      <Circle cx={12} cy={12} r={3.6} fill={cut} />
    </G>
  ),
  // The tea boy's hanging tray.
  teas: (_, cut) => (
    <G>
      <Circle cx={12} cy={2.4} r={1.6} fill="none" stroke={colors.woodDark} strokeWidth={1.3} />
      <Path {...line(colors.woodDark, 1.4)} d="M12 4L1.8 19.5M12 4l10.2 15.5" />
      {[6.3, 12.9].map((x) => (
        <G key={x}>
          <Path fill={colors.red} d={`M${x - 0.3} 10h5.4c.1 1.5-.7 2.3-.7 3.5 0 1.1 1 1.7 1 3 0 1.6-1 2.5-2.2 2.5H${x + 1.6}c-1.2 0-2.2-.9-2.2-2.5 0-1.3 1-1.9 1-3 0-1.2-.8-2-.7-3.5z`} />
          <Rect fill={cut} x={x + 0.7} y={10.9} width={3.4} height={1.2} />
        </G>
      ))}
      <Rect x={0.8} y={19.3} width={22.4} height={3.2} rx={1.6} fill={colors.wood} />
    </G>
  ),
  // Knuckles rapping the table.
  knock: (c, cut) => (
    <G>
      <Path {...line(c, 1.9)} d="M3.2 5.5L1.5 3.5M7.5 3.5L7 1M12.2 3.5l1-2.4" />
      <Path fill={c} d="M3 10.5c0-2.3 1.5-3.7 3.6-3.7h9.6c3.4 0 5.3 2.3 5.3 5.7v3.2c0 3-1.2 4.3-1.2 7.3H9.8c0-2.3-.8-3-2.6-3.7C4.3 18.2 3 16.8 3 14.3z" />
      <Path {...line(cut, 1.4)} d="M7.2 7.5v5.2M11.2 7.5v5.2M15.2 7.5v5.2M4 14.2h9.5c1.5 0 2.2.7 2.2 1.7s-.7 1.7-2.2 1.7h-2.7" />
    </G>
  ),
  back: (c) => <Path {...line(c, 2.8)} d="M14.5 5l-7 7 7 7" />,
};
