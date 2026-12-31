// Records matches played by the TypeScript rules so the Godot port can be checked against them.
// Usage: npx tsx tools/make_parity.ts godot/tests/parity.json
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { chooseAction, Difficulty, KNOCK_MEMORY } from '../src/engine/bot';
import { applyAction, startRound } from '../src/engine/game';
import { nextRandom } from '../src/engine/rng';
import { GameState, SUITS } from '../src/engine/types';

const LEVELS: Difficulty[] = ['easy', 'medium', 'hard'];
const PHASES = ['play', 'drawn', 'bonus', 'over'];

function digest(s: GameState): string {
  const numbers = [
    ...s.seats.flatMap((seat) => [...seat.hand.map((t) => t.id), 'h', seat.score]),
    ...s.stock.map((t) => t.id), 's',
    ...s.corners.flatMap((c) => [...c.tiles.map((t) => t.id), 'c', SUITS.indexOf(c.suit), c.closedFor ?? -1]),
    s.turn, PHASES.indexOf(s.phase), s.drawnTileId ?? -1, s.knockOwedBy ?? -1, s.winner ?? -1, s.rng >>> 0,
  ];
  return createHash('md5').update(numbers.join(',')).digest('hex').slice(0, 8);
}

function record(seed: number) {
  let dice = seed;
  const random = () => {
    const roll = nextRandom(dice);
    dice = roll.state;
    return roll.value;
  };
  const seats = 2 + (seed % 3);
  let state = startRound({ seatCount: seats, seed });
  const steps = [digest(state)];
  while (state.phase !== 'over') {
    const level = LEVELS[(state.turn + seed) % 3];
    state = applyAction(state, chooseAction(state, level, random)).state;
    if (state.knockOwedBy !== null && random() < KNOCK_MEMORY[level]) {
      state = applyAction(state, { type: 'knock', seat: state.knockOwedBy }).state;
    }
    steps.push(digest(state));
  }
  return { seed, seats, steps: steps.join(' ') };
}

const seeds = Array.from({ length: 60 }, (_, i) => i * 37 + 1);
writeFileSync(process.argv[2], JSON.stringify(seeds.map(record), null, 1) + '\n');
