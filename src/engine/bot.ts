import { cardPoints, isSuitless } from './deck';
import { canPass, legalMoves, nextSeat, topCard } from './game';
import { Action, Card, GameState, Move, SUITS, Suit } from './types';

export type Difficulty = 'easy' | 'medium' | 'hard';

/** Chance that a bot remembers to ring when it is down to one card. */
export const BELL_MEMORY: Record<Difficulty, number> = { easy: 0.6, medium: 0.88, hard: 1 };

/** Picks an action using only what the active seat could see at a real table. */
export function chooseAction(state: GameState, difficulty: Difficulty, random: () => number): Action {
  const moves = legalMoves(state);
  if (moves.length === 0) return canPass(state) ? { type: 'pass' } : { type: 'draw' };

  const move = pickMove(state, moves, difficulty, random);
  const rest = state.seats[state.turn].hand.filter((c) => c.id !== move.card.id);
  const suit = isSuitless(move.card) ? pickSuit(rest, difficulty, random) : undefined;
  return { type: 'play', cardId: move.card.id, door: move.door, suit };
}

function pickMove(state: GameState, moves: Move[], difficulty: Difficulty, random: () => number): Move {
  if (difficulty === 'easy') return moves[Math.floor(random() * moves.length)];
  const score = difficulty === 'medium' ? scoreByWeight : scoreByPosition;
  let best = moves[0];
  let bestScore = -Infinity;
  for (const move of moves) {
    // The jitter only breaks ties.
    const value = score(state, move) + random() * 0.01;
    if (value > bestScore) {
      best = move;
      bestScore = value;
    }
  }
  return best;
}

/** Medium: dump heavy cards, keep suitless ones for when nothing else fits. */
const scoreByWeight = (_: GameState, { card }: Move): number => (isSuitless(card) ? -1 : cardPoints(card));

/** Hard: keep the hand playable, chase double doors, and slow down whoever is close to winning. */
function scoreByPosition(state: GameState, { card, door }: Move): number {
  const hand = state.seats[state.turn].hand.filter((c) => c.id !== card.id);
  if (hand.length === 0) return 1000;

  const other = state.doors[door === 0 ? 1 : 0];
  const nextCount = state.seats[nextSeat(state)].hand.length;
  const lowestRival = Math.min(...state.seats.filter((_, i) => i !== state.turn).map((s) => s.hand.length));
  const danger = nextCount <= 2 ? 3 : nextCount <= 4 ? 1.5 : 1;

  let score = cardPoints(card) * 0.15;
  const suit = card.suit ?? favouriteSuit(hand);
  score += hand.filter((c) => fits(c, suit, card) || fits(c, other.suit, topCard(other))).length * 1.2;

  const makesDouble = card.kind === 'number' && card.value === topCard(other).value;
  if (makesDouble && hand.some((c) => fits(c, suit, card) || fits(c, other.suit, topCard(other)))) score += 6;

  if (card.kind === 'cousins') score += 2 * danger;
  if (card.kind === 'lock') score += 1.2 * danger;
  if (card.kind === 'draft') score += hand.length > lowestRival ? 1 : -1;
  if (card.kind === 'goldday') score += lowestRival <= 2 ? 6 : -4;
  if (card.kind === 'janitor') score += lowestRival <= 2 || hand.length <= 2 ? 0 : -8;
  return score;
}

const fits = (card: Card, suit: Suit, top: Card): boolean =>
  isSuitless(card) ||
  card.suit === suit ||
  (card.kind === 'number' ? card.value === top.value : card.kind === top.kind);

function pickSuit(hand: readonly Card[], difficulty: Difficulty, random: () => number): Suit {
  return difficulty === 'easy' ? SUITS[Math.floor(random() * SUITS.length)] : favouriteSuit(hand);
}

export function favouriteSuit(hand: readonly Card[]): Suit {
  const count = (suit: Suit) => hand.filter((c) => c.suit === suit).length;
  return SUITS.reduce((best, suit) => (count(suit) > count(best) ? suit : best), SUITS[0]);
}
