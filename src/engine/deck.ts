import { Card, Kind, SUITS, Suit } from './types';

export const MAX_VALUE = 8;

const COPIES = { number: 2, lock: 2, cousins: 2, draft: 1, janitor: 4, goldday: 4 } as const;

const SPECIAL_POINTS = 10;
const SUITLESS_POINTS = 20;

export function buildDeck(): Card[] {
  const deck: Card[] = [];
  const add = (kind: Kind, suit: Suit | null, value: number | null, copies: number) => {
    for (let i = 0; i < copies; i++) deck.push({ id: deck.length, kind, suit, value });
  };
  for (const suit of SUITS) {
    for (let value = 1; value <= MAX_VALUE; value++) add('number', suit, value, COPIES.number);
    add('lock', suit, null, COPIES.lock);
    add('cousins', suit, null, COPIES.cousins);
    add('draft', suit, null, COPIES.draft);
  }
  add('janitor', null, null, COPIES.janitor);
  add('goldday', null, null, COPIES.goldday);
  return deck;
}

export const isSuitless = (card: Card): boolean => card.suit === null;

/** Penalty for still holding the card when the round ends. */
export function cardPoints(card: Card): number {
  if (card.value !== null) return card.value;
  return isSuitless(card) ? SUITLESS_POINTS : SPECIAL_POINTS;
}

export const handPoints = (hand: readonly Card[]): number =>
  hand.reduce((sum, card) => sum + cardPoints(card), 0);
