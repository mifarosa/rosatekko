import { Tile, Kind, SUITS, Suit } from './types';

export const MAX_VALUE = 13;

const COPIES = { number: 2, spoon: 3, kibitz: 3, handoff: 2, okey: 4, teas: 4 } as const;

const SPECIAL_POINTS = 10;
const SUITLESS_POINTS = 20;

export function buildDeck(): Tile[] {
  const deck: Tile[] = [];
  const add = (kind: Kind, suit: Suit | null, value: number | null, copies: number) => {
    for (let i = 0; i < copies; i++) deck.push({ id: deck.length, kind, suit, value });
  };
  for (const suit of SUITS) {
    for (let value = 1; value <= MAX_VALUE; value++) add('number', suit, value, COPIES.number);
    add('spoon', suit, null, COPIES.spoon);
    add('kibitz', suit, null, COPIES.kibitz);
    add('handoff', suit, null, COPIES.handoff);
  }
  add('okey', null, null, COPIES.okey);
  add('teas', null, null, COPIES.teas);
  return deck;
}

export const isSuitless = (tile: Tile): boolean => tile.suit === null;

/** Penalty for still holding the tile when the round ends. */
export function tilePoints(tile: Tile): number {
  if (tile.value !== null) return tile.value;
  return isSuitless(tile) ? SUITLESS_POINTS : SPECIAL_POINTS;
}

export const handPoints = (hand: readonly Tile[]): number =>
  hand.reduce((sum, tile) => sum + tilePoints(tile), 0);
