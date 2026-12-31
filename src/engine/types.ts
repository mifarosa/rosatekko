export const SUITS = ['cay', 'terlik', 'kolonya', 'semsiye'] as const;
export type Suit = (typeof SUITS)[number];

/**
 * number   plain guest, matched by suit or value
 * lock     locks the door it lands on for the next player's turn
 * cousins  next player takes two guests, then still plays
 * draft    everyone hands one random card to the next player
 * janitor  goes on any door, even a locked one, and sets its suit
 * goldday  goes on any unlocked door, sets its suit, everyone else takes a guest
 */
export type Kind = 'number' | 'lock' | 'cousins' | 'draft' | 'janitor' | 'goldday';

export interface Card {
  readonly id: number;
  readonly kind: Kind;
  /** null for the two suitless kinds (janitor, goldday). */
  readonly suit: Suit | null;
  /** 1-8 for number cards, otherwise null. */
  readonly value: number | null;
}

export type DoorIndex = 0 | 1;

export interface Door {
  /** Bottom to top. The last card is the one to match. */
  readonly cards: readonly Card[];
  /** Suit to match; differs from the top card only after a suitless card. */
  readonly suit: Suit;
  /** Seat that cannot use this door on its turn, or null when unlocked. */
  readonly lockedFor: number | null;
}

export interface Seat {
  readonly hand: readonly Card[];
  readonly score: number;
}

/**
 * play   the active seat must play or draw
 * drawn  the active seat just drew and may play that card or pass
 * bonus  both doors show the same number, so the seat may play again or pass
 * over   the round has ended
 */
export type Phase = 'play' | 'drawn' | 'bonus' | 'over';

export interface GameState {
  readonly seats: readonly Seat[];
  readonly stairs: readonly Card[];
  readonly doors: readonly [Door, Door];
  readonly turn: number;
  readonly phase: Phase;
  readonly drawnCardId: number | null;
  /** Seat that is down to one card and has not rung the bell yet. */
  readonly bellOwedBy: number | null;
  /** Passes in a row, used to end a round that nobody can move in. */
  readonly idlePasses: number;
  readonly round: number;
  readonly winner: number | null;
  readonly rng: number;
}

export type Action =
  | { readonly type: 'play'; readonly cardId: number; readonly door: DoorIndex; readonly suit?: Suit }
  | { readonly type: 'draw' }
  | { readonly type: 'pass' }
  | { readonly type: 'ring'; readonly seat: number };

export type DrawReason = 'turn' | 'cousins' | 'goldday' | 'bell';

export type GameEvent =
  | { readonly type: 'played'; readonly seat: number; readonly card: Card; readonly door: DoorIndex; readonly suit: Suit }
  | { readonly type: 'drew'; readonly seat: number; readonly cards: readonly Card[]; readonly reason: DrawReason }
  | { readonly type: 'locked'; readonly door: DoorIndex; readonly seat: number }
  | { readonly type: 'drafted' }
  | { readonly type: 'bonus'; readonly seat: number }
  | { readonly type: 'rang'; readonly seat: number }
  | { readonly type: 'passed'; readonly seat: number }
  | { readonly type: 'reshuffled' }
  | { readonly type: 'roundOver'; readonly winner: number; readonly penalties: readonly number[] };

export interface Move {
  readonly card: Card;
  readonly door: DoorIndex;
}
