import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { Kind, Suit } from '../engine/types';

export type GlyphName = Suit | Exclude<Kind, 'number'> | 'bell' | 'back';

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

const shapes: Record<GlyphName, (color: string, cut: string) => React.ReactNode> = {
  // Tulip-shaped tea glass on its saucer.
  cay: (c, cut) => (
    <G>
      <Path fill={c} d="M6.8 1.5h10.4c.2 3-1.3 4.7-1.3 7 0 2.2 1.9 3.3 1.9 6 0 3-2 4.8-4.3 4.8h-3c-2.3 0-4.3-1.8-4.3-4.8 0-2.7 1.9-3.8 1.9-6 0-2.3-1.5-4-1.3-7z" />
      <Path fill={cut} d="M8.8 3.2h6.4c0 .8-.2 1.5-.4 2.2H9.2c-.2-.7-.4-1.4-.4-2.2z" />
      <Path fill="none" stroke={cut} strokeWidth={1.3} strokeLinecap="round" d="M8.5 14.2c0-1.2.5-2 1.1-2.9" />
      <Path fill={c} d="M3 20.3h18c-.6 1.7-2 2.5-4 2.5H7c-2 0-3.4-.8-4-2.5z" />
    </G>
  ),
  // House slipper from above: sole plus a wide strap.
  terlik: (c, cut) => (
    <G transform="rotate(18 12 12)">
      <Path fill={c} d="M12 1c3.7 0 5.6 2.7 5.6 6.3 0 3-1.3 4.3-1.3 7.2 0 3.3.3 8.5-4.3 8.5s-4.3-5.2-4.3-8.5c0-2.9-1.3-4.2-1.3-7.2C6.4 3.7 8.3 1 12 1z" />
      <Path fill={cut} d="M5.6 10.3C8 8.3 16 8.3 18.4 10.3l-.2 1.5C15.6 10.1 8.4 10.1 5.8 11.8z" />
      <Path fill={cut} d="M9.3 6.2C9.3 4 10.4 2.9 12 2.9s2.7 1.1 2.7 3.3c-1.7-.5-3.7-.5-5.4 0z" />
    </G>
  ),
  // Cologne bottle with a lemon drop on the label.
  kolonya: (c, cut) => (
    <G>
      <Rect fill={c} x={9} y={1} width={6} height={3.6} rx={1} />
      <Path fill={c} d="M10 5.6h4v1.7c2.9.7 4.5 2.3 4.5 5V20a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3v-7.7c0-2.7 1.6-4.3 4.5-5z" />
      <Path fill={cut} d="M12 11.2c1.9 2.1 2.9 3.6 2.9 5.1a2.9 2.9 0 0 1-5.8 0c0-1.5 1-3 2.9-5.1z" />
    </G>
  ),
  semsiye: (c) => (
    <G>
      <Path fill={c} d="M12 2.5c5.7 0 10.2 4.3 10.5 10.3-1.5-1.7-3.7-1.7-5.2 0-1.5-1.7-3.8-1.7-5.3 0-1.5-1.7-3.8-1.7-5.3 0-1.5-1.7-3.7-1.7-5.2 0C1.8 6.8 6.3 2.5 12 2.5z" />
      <Path {...line(c)} d="M12 1.8V20a2.3 2.3 0 0 1-4.6 0" />
    </G>
  ),
  lock: (c, cut) => (
    <G>
      <Path {...line(c, 2.6)} d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" />
      <Rect fill={c} x={4} y={10} width={16} height={12.5} rx={3} />
      <Circle fill={cut} cx={12} cy={15} r={2} />
      <Rect fill={cut} x={11.1} y={15.5} width={1.8} height={4} rx={0.9} />
    </G>
  ),
  // Two cousins, one peeking from behind.
  cousins: (c, cut) => (
    <G>
      <Circle fill={c} cx={16.5} cy={7} r={3.6} />
      <Path fill={c} d="M10.5 20.5c0-5.5 2.4-8 6-8s6 2.5 6 8z" />
      <Circle fill={c} stroke={cut} strokeWidth={1.5} cx={8.2} cy={8.4} r={4.6} />
      <Path fill={c} stroke={cut} strokeWidth={1.5} d="M.8 23c0-6.2 2.9-9 7.4-9s7.4 2.8 7.4 9z" />
    </G>
  ),
  draft: (c) => (
    <G>
      <Path {...line(c, 2.3)} d="M2 9h12.5a3.2 3.2 0 1 0-3-4.3" />
      <Path {...line(c, 2.3)} d="M2 13.5h17a2.9 2.9 0 1 1-2.7 4" />
      <Path {...line(c, 2.3)} d="M4 18h7a2.2 2.2 0 1 1-2 3" />
    </G>
  ),
  // The janitor's master key.
  janitor: (c, cut) => (
    <G transform="rotate(-45 12 12)">
      <Circle fill={c} cx={12} cy={4.5} r={6} />
      <Circle fill={cut} cx={12} cy={3.2} r={2.2} />
      <Path fill={c} d="M10.4 9h3.2v15.5h-3.2z M13 15.4h5v3h-5z M13 20.6h3.8v3H13z" />
    </G>
  ),
  // Gold coin pinned to a ribbon.
  goldday: (c, cut) => (
    <G>
      <Path fill={c} d="M5 1h14l-3.2 8.5H8.2z" />
      <Path fill={cut} d="M10.6 1h2.8v7h-2.8z" />
      <Circle fill={c} stroke={cut} strokeWidth={1.2} cx={12} cy={15.5} r={7.3} />
      <Path fill={cut} d="M12 11l1.3 2.9 3.2.3-2.4 2.1.7 3.1-2.8-1.6-2.8 1.6.7-3.1-2.4-2.1 3.2-.3z" />
    </G>
  ),
  bell: (c) => (
    <G>
      <Path fill={c} d="M12 2a1.7 1.7 0 0 1 1.7 1.7v.6c3 .7 4.8 3.2 4.8 6.4v4l2 2.9a.9.9 0 0 1-.7 1.4H4.2a.9.9 0 0 1-.7-1.4l2-2.9v-4c0-3.2 1.8-5.7 4.8-6.4v-.6A1.7 1.7 0 0 1 12 2z" />
      <Path fill={c} d="M9.3 20.3h5.4a2.7 2.7 0 0 1-5.4 0z" />
    </G>
  ),
  back: (c) => <Path {...line(c, 2.8)} d="M14.5 5l-7 7 7 7" />,
};
