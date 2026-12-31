import { Suit } from '../engine/types';

/** A tea-house okey table: blue limewash, walnut, green baize and ivory tiles. */
export const colors = {
  wall: '#A9CDD2',
  wainscot: '#74A5AD',
  felt: '#17684B',
  feltDark: '#105039',
  feltLine: '#5FA98A',
  wood: '#9A5B30',
  woodDark: '#63351A',
  woodLight: '#BC8050',
  ivory: '#FFF8E7',
  ivoryShade: '#D3BF92',
  ink: '#2A1D17',
  inkSoft: '#6B574B',
  steel: '#DCE3E6',
  steelDark: '#77868C',
  red: '#C1272D',
  redDark: '#86161B',
} as const;

/** The four colours of a classic okey set. */
export const suitColors: Record<Suit, string> = {
  cay: '#C1272D',
  simit: '#BF7A00',
  nazar: '#1557A8',
  kahve: '#22201F',
};

export const fonts = {
  display: 'SofiaSansExtraCondensed_900Black',
  body: 'SofiaSans_500Medium',
  bold: 'SofiaSans_800ExtraBold',
} as const;
