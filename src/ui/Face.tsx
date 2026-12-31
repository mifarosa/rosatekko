import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Neighbour } from '../strings';
import { colors } from './theme';

interface Props {
  face: Neighbour['face'];
  size: number;
  active: boolean;
}

/** A neighbour seen through the brass peephole. */
export function Face({ face, size, active }: Props) {
  const clip = `hole-${face}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <ClipPath id={clip}>
          <Circle cx={50} cy={50} r={41} />
        </ClipPath>
      </Defs>
      <Circle cx={50} cy={50} r={49} fill={active ? colors.brass : colors.steelDark} />
      <Circle cx={50} cy={50} r={43.5} fill={active ? colors.brassDark : colors.inkSoft} />
      <G clipPath={`url(#${clip})`}>
        <Rect width={100} height={100} fill={active ? '#F6D98A' : '#B9C4BE'} />
        {portraits[face]}
      </G>
    </Svg>
  );
}

const eyes = (y: number, gap: number) => (
  <G fill={colors.ink}>
    <Circle cx={50 - gap} cy={y} r={3.2} />
    <Circle cx={50 + gap} cy={y} r={3.2} />
  </G>
);

const portraits: Record<Neighbour['face'], React.ReactNode> = {
  // Hair curlers, round glasses, a raised eyebrow.
  perihan: (
    <G>
      <Path fill="#8A2F5C" d="M10 100c2-20 18-26 40-26s38 6 40 26z" />
      <Ellipse cx={50} cy={40} rx={31} ry={27} fill="#5B2E22" />
      {[[27, 26], [42, 17], [58, 17], [73, 26]].map(([x, y]) => (
        <G key={x}>
          <Rect x={x - 8} y={y - 6} width={16} height={12} rx={5} fill="#F08DB0" />
          <Path stroke="#B94C78" strokeWidth={2} d={`M${x - 3} ${y - 6}v12M${x + 3} ${y - 6}v12`} />
        </G>
      ))}
      <Ellipse cx={50} cy={54} rx={24} ry={26} fill="#EDB48C" />
      {eyes(53, 10)}
      <G fill="none" stroke={colors.ink} strokeWidth={2.5}>
        <Circle cx={39.5} cy={53} r={8} />
        <Circle cx={60.5} cy={53} r={8} />
        <Path d="M47.5 53h5M32 42q6-4 13-1M55 39q7-5 13 1" />
      </G>
      <Path fill="#B3293F" d="M42 68q8 7 16 0q-8-3-16 0z" />
    </G>
  ),
  // Flat cap and a moustache that arrives before he does.
  riza: (
    <G>
      <Path fill="#33566B" d="M8 100c2-20 18-25 42-25s40 5 42 25z" />
      <Path fill={colors.paper} d="M42 76h16l-8 14z" />
      <Ellipse cx={50} cy={53} rx={26} ry={27} fill="#D99A6C" />
      <Path fill="#6B5A45" d="M19 38c2-17 15-24 32-24s31 8 31 22c-8 5-20 6-32 6-10 0-22 0-31-4z" />
      <Path fill="#4D3F2F" d="M19 38c12 4 40 6 63-2 2 5-3 9-10 10-16 2-42 1-53-8z" />
      {eyes(54, 11)}
      <Path fill="#C27F52" d="M50 55q6 8 0 11q-6-3 0-11z" />
      <Path fill="#2D211C" d="M50 65c7-3 17-1 21 8-8 3-15 1-21-2-6 3-13 5-21 2 4-9 14-11 21-8z" />
    </G>
  ),
  // Headphones, blunt fringe, half a smile.
  defne: (
    <G>
      <Path fill="#E2761B" d="M12 100c2-18 18-24 38-24s36 6 38 24z" />
      <Path fill="#1F1B2E" d="M20 82V46c0-20 13-31 30-31s30 11 30 31v36H66V46H34v36z" />
      <Ellipse cx={50} cy={53} rx={23} ry={26} fill="#F2C39D" />
      <Path fill="#1F1B2E" d="M26 46c0-16 9-24 24-24s24 8 24 24c-8-4-40-4-48 0z" />
      {eyes(56, 10)}
      <Path fill="none" stroke={colors.ink} strokeWidth={2.5} strokeLinecap="round" d="M44 69q8 5 13-2" />
      <Path fill="none" stroke="#0C7480" strokeWidth={6} d="M20 50C20 26 32 11 50 11s30 15 30 39" />
      <Rect x={13} y={45} width={13} height={22} rx={6} fill="#0C7480" />
      <Rect x={74} y={45} width={13} height={22} rx={6} fill="#0C7480" />
    </G>
  ),
};
