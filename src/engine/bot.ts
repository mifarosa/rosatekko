import { tilePoints, isSuitless } from './deck';
import { canPass, legalMoves, nextSeat, topTile } from './game';
import { Action, Tile, GameState, Move, SUITS, Suit } from './types';

export type Difficulty = 'easy' | 'medium' | 'hard';

/** Chance that a bot remembers to knock when it is down to one tile. */
export const KNOCK_MEMORY: Record<Difficulty, number> = { easy: 0.6, medium: 0.88, hard: 1 };

/** Picks an action using only what the active seat could see at a real table. */
export function chooseAction(state: GameState, difficulty: Difficulty, random: () => number): Action {
  const moves = legalMoves(state);
  if (moves.length === 0) return canPass(state) ? { type: 'pass' } : { type: 'draw' };

  const move = pickMove(state, moves, difficulty, random);
  const rest = state.seats[state.turn].hand.filter((c) => c.id !== move.tile.id);
  const suit = isSuitless(move.tile) ? pickSuit(rest, difficulty, random) : undefined;
  return { type: 'play', tileId: move.tile.id, corner: move.corner, suit };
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

/** Medium: dump heavy tiles, keep suitless ones for when nothing else fits. */
const scoreByWeight = (_: GameState, { tile }: Move): number => (isSuitless(tile) ? -1 : tilePoints(tile));

/** Hard: keep the hand playable, chase double corners, and slow down whoever is close to winning. */
function scoreByPosition(state: GameState, { tile, corner }: Move): number {
  const hand = state.seats[state.turn].hand.filter((c) => c.id !== tile.id);
  if (hand.length === 0) return 1000;

  const other = state.corners[corner === 0 ? 1 : 0];
  const nextCount = state.seats[nextSeat(state)].hand.length;
  const lowestRival = Math.min(...state.seats.filter((_, i) => i !== state.turn).map((s) => s.hand.length));
  const danger = nextCount <= 2 ? 3 : nextCount <= 4 ? 1.5 : 1;

  let score = tilePoints(tile) * 0.15;
  const suit = tile.suit ?? favouriteSuit(hand);
  score += hand.filter((c) => fits(c, suit, tile) || fits(c, other.suit, topTile(other))).length * 1.2;

  const makesDouble = tile.kind === 'number' && tile.value === topTile(other).value;
  if (makesDouble && hand.some((c) => fits(c, suit, tile) || fits(c, other.suit, topTile(other)))) score += 6;

  if (tile.kind === 'kibitz') score += 2 * danger;
  if (tile.kind === 'spoon') score += 1.2 * danger;
  if (tile.kind === 'handoff') score += hand.length > lowestRival ? 1 : -1;
  if (tile.kind === 'teas') score += lowestRival <= 2 ? 6 : -4;
  if (tile.kind === 'okey') score += lowestRival <= 2 || hand.length <= 2 ? 0 : -8;
  return score;
}

const fits = (tile: Tile, suit: Suit, top: Tile): boolean =>
  isSuitless(tile) ||
  tile.suit === suit ||
  (tile.kind === 'number' ? tile.value === top.value : tile.kind === top.kind);

function pickSuit(hand: readonly Tile[], difficulty: Difficulty, random: () => number): Suit {
  return difficulty === 'easy' ? SUITS[Math.floor(random() * SUITS.length)] : favouriteSuit(hand);
}

export function favouriteSuit(hand: readonly Tile[]): Suit {
  const count = (suit: Suit) => hand.filter((c) => c.suit === suit).length;
  return SUITS.reduce((best, suit) => (count(suit) > count(best) ? suit : best), SUITS[0]);
}
