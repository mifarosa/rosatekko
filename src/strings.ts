import { Difficulty } from './engine/bot';
import { CornerIndex, GameEvent, Kind, Suit, Tile } from './engine/types';

/** Tiles are called by colour, the way okey players do. */
export const suitNames: Record<Suit, string> = {
  cay: 'Kırmızı',
  simit: 'Sarı',
  nazar: 'Mavi',
  kahve: 'Siyah',
};

/** What the symbol under the number shows, so colour is never the only clue. */
export const symbolNames: Record<Suit, string> = {
  cay: 'çay',
  simit: 'simit',
  nazar: 'nazar boncuğu',
  kahve: 'cezve',
};

export type SpecialKind = Exclude<Kind, 'number'>;

export const kindNames: Record<SpecialKind, string> = {
  spoon: 'Kaşık',
  kibitz: 'Yancılar',
  handoff: 'Elden Ele',
  okey: 'Okey',
  teas: 'Çaylar Benden',
};

export const kindRules: Record<SpecialKind, string> = {
  spoon: 'Attığın köşe, sıradaki oyuncuya bir tur kapanır.',
  kibitz: 'Sıradakinin yanına iki yancı oturur: iki taş alır, sonra yine oynar.',
  handoff: 'Herkes ıstakasından rastgele bir taşı sıradakine verir.',
  okey: 'Her köşeye atılır, kapalıysa bile. Yeni rengi sen seçersin.',
  teas: 'Açık her köşeye atılır. Rengi sen seçersin, diğer herkes birer taş alır.',
};

export const difficultyNames: Record<Difficulty, string> = { easy: 'Kolay', medium: 'Orta', hard: 'Zor' };

export const cornerNames: Record<CornerIndex, string> = { 0: 'Sol köşe', 1: 'Sağ köşe' };

const toCorner: Record<CornerIndex, string> = { 0: 'sol köşeye', 1: 'sağ köşeye' };

export const tileName = (tile: Tile): string => {
  const name = tile.kind === 'number' ? String(tile.value) : kindNames[tile.kind];
  return tile.suit ? `${suitNames[tile.suit]} ${name}` : name;
};

export interface Neighbour {
  readonly name: string;
  readonly face: 'perihan' | 'riza' | 'defne';
}

export const neighbours: readonly Neighbour[] = [
  { name: 'Perihan Teyze', face: 'perihan' },
  { name: 'Rıza Bey', face: 'riza' },
  { name: 'Defne', face: 'defne' },
];

export const seatName = (seat: number): string => (seat === 0 ? 'Sen' : neighbours[seat - 1].name);

/** One line for the table, or null when the event needs no words. */
export function describe(event: GameEvent): string | null {
  switch (event.type) {
    case 'played':
      return event.seat === 0
        ? `${tileName(event.tile)} ${toCorner[event.corner]} gitti.`
        : `${seatName(event.seat)} ${toCorner[event.corner]} ${tileName(event.tile)} attı.`;
    case 'drew':
      return describeDraw(event);
    case 'closed':
      return event.seat === 0
        ? `${cornerNames[event.corner]} bu tur sana kapalı.`
        : `${cornerNames[event.corner]} kapandı. Sırada ${seatName(event.seat)} var.`;
    case 'handedOff':
      return 'Elden ele! Herkes sıradakine bir taş verdi.';
    case 'bonus':
      return event.seat === 0 ? 'Çift yaptın!' : `${seatName(event.seat)} çift yaptı.`;
    case 'knocked':
      return event.seat === 0 ? 'Masaya vurdun. Son taşın!' : `${seatName(event.seat)} masaya vurdu. Son taşı!`;
    case 'passed':
      return event.seat === 0 ? 'Sıranı geçtin.' : `${seatName(event.seat)} geçti.`;
    case 'reshuffled':
    case 'roundOver':
      return null;
  }
}

function describeDraw(event: Extract<GameEvent, { type: 'drew' }>): string {
  const self = event.seat === 0;
  const name = seatName(event.seat);
  switch (event.reason) {
    case 'turn':
      return self ? 'Ortadan bir taş çektin.' : `${name} ortadan taş çekti.`;
    case 'kibitz':
      return self ? 'Yancılar yanına oturdu: iki taş.' : `Yancılar oturdu: ${name} iki taş aldı.`;
    case 'teas':
      return 'Çaylar geldi! Diğer herkes birer taş aldı.';
    case 'knock':
      return self ? 'Masaya vurmayı unuttun: iki taş.' : `${name} masaya vurmayı unuttu: iki taş.`;
  }
}
