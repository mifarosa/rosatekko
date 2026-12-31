/** Mulberry32. The state travels with the game so a seed always replays the same way. */
export function nextRandom(state: number): { value: number; state: number } {
  const next = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(next ^ (next >>> 15), 1 | next);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, state: next };
}

/** Uniform integer in [0, bound). */
export function randomInt(state: number, bound: number): { value: number; state: number } {
  const roll = nextRandom(state);
  return { value: Math.floor(roll.value * bound), state: roll.state };
}

/** Fisher-Yates on a copy. */
export function shuffle<T>(items: readonly T[], state: number): { items: T[]; state: number } {
  const out = [...items];
  let s = state;
  for (let i = out.length - 1; i > 0; i--) {
    const roll = randomInt(s, i + 1);
    s = roll.state;
    [out[i], out[roll.value]] = [out[roll.value], out[i]];
  }
  return { items: out, state: s };
}
