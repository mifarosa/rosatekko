import { GameState } from './types';

export type MatchLength = 'single' | 'long';

/** In a long match, rounds continue until someone's penalty reaches this. */
export const PENALTY_LIMIT = 100;

export const isMatchOver = (state: GameState, length: MatchLength): boolean =>
  state.phase === 'over' && (length === 'single' || state.seats.some((s) => s.score >= PENALTY_LIMIT));

/** The lowest penalty wins; the last round's winner takes a tie. */
export function matchWinner(state: GameState): number {
  const lowest = Math.min(...state.seats.map((s) => s.score));
  if (state.winner !== null && state.seats[state.winner].score === lowest) return state.winner;
  return state.seats.findIndex((s) => s.score === lowest);
}
