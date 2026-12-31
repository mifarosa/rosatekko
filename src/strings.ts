import { Difficulty } from './engine/bot';
import { Card, DoorIndex, GameEvent, Kind, Suit } from './engine/types';

export const APP_NAME = 'Çat Kapı';

export const suitNames: Record<Suit, string> = {
  cay: 'Çay',
  terlik: 'Terlik',
  kolonya: 'Kolonya',
  semsiye: 'Şemsiye',
};

export const kindNames: Record<Exclude<Kind, 'number'>, string> = {
  lock: 'Kilit',
  cousins: 'Kuzenler',
  draft: 'Cereyan',
  janitor: 'Kapıcı',
  goldday: 'Altın Günü',
};

export const kindRules: Record<Exclude<Kind, 'number'>, string> = {
  lock: 'Oynadığın kapı, sıradaki komşu için bir tur kilitlenir.',
  cousins: 'Sıradaki komşuya iki misafir gelir. O yine de oynar.',
  draft: 'Herkes elinden rastgele bir kartı sıradaki komşuya verir.',
  janitor: 'Her kapıya oynanır, kilitliyse bile. Kapının yeni takımını sen seçersin.',
  goldday: 'Kilitli olmayan her kapıya oynanır. Takımı sen seçersin, diğer herkese birer misafir gelir.',
};

export const difficultyNames: Record<Difficulty, string> = { easy: 'Kolay', medium: 'Orta', hard: 'Zor' };

export const doorNames: Record<DoorIndex, string> = { 0: 'Ön kapı', 1: 'Arka kapı' };

const doorTo: Record<DoorIndex, string> = { 0: 'ön kapıya', 1: 'arka kapıya' };

export const cardName = (card: Card): string => {
  const name = card.kind === 'number' ? String(card.value) : kindNames[card.kind];
  return card.suit ? `${suitNames[card.suit]} ${name}` : name;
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

/** One line for the landing, or null when the event needs no words. */
export function describe(event: GameEvent): string | null {
  switch (event.type) {
    case 'played':
      return event.seat === 0
        ? `${cardName(event.card)}, ${doorTo[event.door]} gitti.`
        : `${seatName(event.seat)} ${doorTo[event.door]} ${cardName(event.card)} oynadı.`;
    case 'drew':
      return describeDraw(event);
    case 'locked':
      return event.seat === 0
        ? `${doorNames[event.door]} bu tur sana kilitli.`
        : `${doorNames[event.door]} kilitlendi. Sırada ${seatName(event.seat)} var.`;
    case 'drafted':
      return 'Cereyan yaptı! Herkes yanındakine bir kart verdi.';
    case 'bonus':
      return event.seat === 0 ? 'Çifte kapı! Bir kart daha oynayabilirsin.' : `${seatName(event.seat)} çifte kapı yaptı.`;
    case 'rang':
      return event.seat === 0 ? 'Zili çaldın. Son kartın!' : `${seatName(event.seat)} zili çaldı. Son kartı!`;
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
      return self ? 'Merdivenden bir misafir geldi.' : `${name} bir misafir aldı.`;
    case 'cousins':
      return self ? 'Kuzenler sana geldi: iki kart.' : `Kuzenler geldi: ${name} iki kart aldı.`;
    case 'goldday':
      return 'Altın günü! Herkese birer misafir geldi.';
    case 'bell':
      return self ? 'Zili çalmayı unuttun: iki kart.' : `${name} zili çalmayı unuttu: iki kart.`;
  }
}
