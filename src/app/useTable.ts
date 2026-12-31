import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { BELL_MEMORY, chooseAction } from '../engine/bot';
import { applyAction, startRound } from '../engine/game';
import { Action, GameEvent, GameState } from '../engine/types';
import { Setup } from './storage';

const BOT_THINK_MS = 1150;
const BOT_BONUS_MS = 800;
const BOT_BELL_MS = 450;
/** How long the player has to ring before the next neighbour moves. */
export const BELL_WINDOW_MS = 2600;
const AUTO_BELL_MS = 350;

export interface TableStep {
  readonly state: GameState;
  /** What just happened, in order. Empty right after a deal or a resume. */
  readonly events: readonly GameEvent[];
  readonly previous: GameState | null;
}

export const newSeed = (): number => (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) | 0;

export const newMatch = (setup: Setup): GameState => startRound({ seatCount: setup.rivals + 1, seed: newSeed() });

export const nextRound = (state: GameState): GameState =>
  startRound({
    seatCount: state.seats.length,
    seed: newSeed(),
    scores: state.seats.map((s) => s.score),
    round: state.round + 1,
    firstSeat: state.round,
  });

/** Runs the rules, the bots and the bell clock. Everything pauses while the app is in the background. */
export function useTable(initial: GameState, setup: Setup, autoBell: boolean) {
  const [step, setStep] = useState<TableStep>({ state: initial, events: [], previous: null });
  const awake = useAwake();
  const { state } = step;

  // A tap and a timer can fire together; an action decided on an older state is dropped.
  const act = useCallback((action: Action, basis: GameState) => {
    setStep((current) => {
      if (current.state !== basis) return current;
      const result = applyAction(current.state, action);
      return { ...result, previous: current.state };
    });
  }, []);

  const deal = useCallback((next: GameState) => setStep({ state: next, events: [], previous: null }), []);

  // A bot decides once, when it gets down to one card, whether it remembers the bell.
  const remembers = useRef<{ seat: number; yes: boolean } | null>(null);
  const owed = state.bellOwedBy;
  useEffect(() => {
    if (owed === null) {
      remembers.current = null;
      return;
    }
    if (!awake) return;
    if (owed === 0) {
      if (!autoBell) return;
    } else {
      remembers.current ??= { seat: owed, yes: Math.random() < BELL_MEMORY[setup.difficulty] };
      if (!remembers.current.yes) return;
    }
    const timer = setTimeout(() => act({ type: 'ring', seat: owed }, state), owed === 0 ? AUTO_BELL_MS : BOT_BELL_MS);
    return () => clearTimeout(timer);
  }, [state, owed, awake, autoBell, setup.difficulty, act]);

  useEffect(() => {
    if (!awake || state.phase === 'over' || state.turn === 0) return;
    const delay = owed === 0 ? BELL_WINDOW_MS : state.phase === 'play' ? BOT_THINK_MS : BOT_BONUS_MS;
    const timer = setTimeout(() => act(chooseAction(state, setup.difficulty, Math.random), state), delay);
    return () => clearTimeout(timer);
  }, [state, owed, awake, setup.difficulty, act]);

  return { step, act, deal };
}

function useAwake(): boolean {
  const [awake, setAwake] = useState(AppState.currentState !== 'background');
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => setAwake(next === 'active'));
    return () => subscription.remove();
  }, []);
  return awake;
}
