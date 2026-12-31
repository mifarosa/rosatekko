// Balance report: npx tsx tools/simulate.ts [rounds]
import { chooseAction, Difficulty, KNOCK_MEMORY } from '../src/engine/bot';
import { applyAction, startRound } from '../src/engine/game';
import { nextRandom } from '../src/engine/rng';

const rounds = Number(process.argv[2] ?? 2000);

function run(levels: Difficulty[]) {
  const wins = levels.map(() => 0);
  const seen: Record<string, number> = {};
  const lengths: number[] = [];
  let choices = 0;
  for (let r = 0; r < rounds; r++) {
    let s = 90001 + r;
    const random = () => {
      const roll = nextRandom(s);
      s = roll.state;
      return roll.value;
    };
    let state = startRound({ seatCount: levels.length, seed: r * 7919 + 13, firstSeat: r % levels.length });
    let steps = 0;
    while (state.phase !== 'over') {
      if (++steps > 5000) throw new Error(`Round ${r} never ended`);
      const action = chooseAction(state, levels[state.turn], random);
      const step = applyAction(state, action);
      state = step.state;
      for (const e of step.events) seen[e.type] = (seen[e.type] ?? 0) + 1;
      if (state.knockOwedBy !== null && random() < KNOCK_MEMORY[levels[state.knockOwedBy]])
        state = applyAction(state, { type: 'knock', seat: state.knockOwedBy }).state;
      choices++;
    }
    wins[state.winner as number]++;
    lengths.push(steps);
  }
  lengths.sort((a, b) => a - b);
  const pct = (n: number) => `${((100 * n) / rounds).toFixed(1)}%`;
  const per = (k: string) => ((seen[k] ?? 0) / rounds).toFixed(1);
  console.log(
    levels.join(' / ').padEnd(34),
    'wins', wins.map(pct).join(' '),
    '| actions p10/p50/p90', [0.1, 0.5, 0.9].map((q) => lengths[Math.floor(rounds * q)]).join('/'),
    '| per round: draws', per('drew'), 'pairs', per('bonus'), 'spoons', per('closed'),
  );
  return choices;
}

run(['hard', 'hard']);
run(['hard', 'hard', 'hard']);
run(['medium', 'medium', 'medium', 'medium']);
run(['easy', 'medium', 'hard']);
run(['hard', 'easy']);
run(['hard', 'medium']);
run(['hard', 'medium', 'medium', 'medium']);
