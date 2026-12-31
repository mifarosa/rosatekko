import { Suit } from '../engine/types';

/** An old apartment landing: two-tone oil paint, lacquered doors, enamel plates, terrazzo floor. */
export const colors = {
  wall: '#DDE7C7',
  paint: '#4F9A86',
  paintEdge: '#2C6458',
  floor: '#C9C3BC',
  floorSpeck: ['#8E857E', '#EFEBE4', '#A9553F', '#5C6B66'],
  door: '#6A2733',
  doorShade: '#4C1823',
  doorPanel: '#7C3340',
  brass: '#E2AE3F',
  brassDark: '#9A6E17',
  plate: '#1B3C86',
  plateText: '#FFFFFF',
  paper: '#FFFDF7',
  ink: '#251B33',
  inkSoft: '#5A5068',
  steel: '#D3D8D9',
  steelDark: '#8C9698',
  danger: '#A81E35',
} as const;

export const suitColors: Record<Suit, string> = {
  cay: '#D65A0C',
  terlik: '#D12E73',
  kolonya: '#0C7480',
  semsiye: '#5B3799',
};

export const fonts = {
  display: 'SofiaSansExtraCondensed_900Black',
  body: 'SofiaSans_500Medium',
  bold: 'SofiaSans_800ExtraBold',
} as const;
