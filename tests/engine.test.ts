import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseAction, Difficulty, KNOCK_MEMORY } from '../src/engine/bot';
import { buildDeck, handPoints } from '../src/engine/deck';
import { applyAction, canDraw, canPass, canPlayOn, legalMoves, startRound, topTile } from '../src/engine/game';
import { isMatchOver, matchWinner } from '../src/engine/match';
import { nextRandom, shuffle } from '../src/engine/rng';
import { Tile, Corner, GameState, Kind, Suit } from '../src/engine/types';

const DECK_SIZE = buildDeck().length;

let nextId = 1000;
const num = (suit: Suit, value: number): Tile => ({ id: nextId++, kind: 'number', suit, value });
const special = (kind: Kind, suit: Suit | null = null): Tile => ({ id: nextId++, kind, suit, value: null });
const corner = (tile: Tile, suit = tile.suit as Suit, closedFor: number | null = null): Corner => ({ tiles: [tile], suit, closedFor });

function table(hands: Tile[][], corners: [Corner, Corner], stock: Tile[] = [], extra: Partial<GameState> = {}): GameState {
  return {
    seats: hands.map((hand) => ({ hand, score: 0 })),
    corners, stock, turn: 0, phase: 'play', drawnTileId: null, knockOwedBy: null,
    idlePasses: 0, round: 1, winner: null, rng: 1, ...extra,
  };
}

const plenty = () => Array.from({ length: 20 }, (_, i) => num('kahve', (i % 8) + 1));
const allTiles = (s: GameState) => [...s.stock, ...s.corners.flatMap((d) => d.tiles), ...s.seats.flatMap((p) => p.hand)];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    const roll = nextRandom(s);
    s = roll.state;
    return roll.value;
  };
}

test('set has 144 tiles with unique ids', () => {
  assert.equal(DECK_SIZE, 144);
  assert.equal(new Set(buildDeck().map((c) => c.id)).size, 144);
});

test('shuffle is uniform over a 4 tile deck', () => {
  const counts = new Map<string, number>();
  let state = 42;
  for (let i = 0; i < 24000; i++) {
    const mixed = shuffle([1, 2, 3, 4], state);
    state = mixed.state;
    const key = mixed.items.join('');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  assert.equal(counts.size, 24);
  const chi = [...counts.values()].reduce((sum, n) => sum + (n - 1000) ** 2 / 1000, 0);
  assert.ok(chi < 41.6, `chi-square ${chi}`);
});

test('corners open on numbers that differ in suit and value', () => {
  for (let seed = 0; seed < 300; seed++) {
    const [a, b] = startRound({ seatCount: 4, seed }).corners.map(topTile);
    assert.equal(a.kind, 'number');
    assert.equal(b.kind, 'number');
    assert.notEqual(a.suit, b.suit);
    assert.notEqual(a.value, b.value);
  }
});

test('a tile matches a corner by suit, value or kind', () => {
  const s = table([[], []], [corner(num('cay', 3)), corner(special('spoon', 'simit'))]);
  assert.ok(canPlayOn(s, num('cay', 7), 0));
  assert.ok(canPlayOn(s, num('nazar', 3), 0));
  assert.ok(!canPlayOn(s, num('nazar', 4), 0));
  assert.ok(canPlayOn(s, special('spoon', 'kahve'), 1));
  assert.ok(!canPlayOn(s, special('handoff', 'kahve'), 1));
  assert.ok(canPlayOn(s, special('teas'), 1));
});

test('a spoon closes the corner for exactly one turn and only the okey ignores it', () => {
  const spoon = special('spoon', 'cay');
  const start = table(
    [[spoon, num('cay', 1), num('cay', 2)], [num('cay', 5), num('simit', 5)], [num('cay', 6), num('cay', 7)]],
    [corner(num('cay', 3)), corner(num('simit', 8))], plenty(),
  );
  const closed = applyAction(start, { type: 'play', tileId: spoon.id, corner: 0 }).state;
  assert.equal(closed.corners[0].closedFor, 1);
  assert.ok(!canPlayOn(closed, num('cay', 5), 0));
  assert.ok(!canPlayOn(closed, special('teas'), 0));
  assert.ok(canPlayOn(closed, special('okey'), 0));
  const after = applyAction(closed, { type: 'play', tileId: closed.seats[1].hand[1].id, corner: 1 }).state;
  assert.equal(after.turn, 2);
  assert.equal(after.corners[0].closedFor, null);
  assert.ok(canPlayOn(after, num('cay', 6), 0));
});

test('kibitzers give two tiles to the next seat, which still plays', () => {
  const tile = special('kibitz', 'cay');
  const s = table([[tile, num('cay', 1), num('cay', 2)], [num('cay', 5)]], [corner(num('cay', 3)), corner(num('simit', 8))], plenty());
  const next = applyAction(s, { type: 'play', tileId: tile.id, corner: 0 }).state;
  assert.equal(next.seats[1].hand.length, 3);
  assert.equal(next.turn, 1);
  assert.equal(next.phase, 'play');
});

test('a round of teas gives one tile to every rival and sets the suit', () => {
  const tile = special('teas');
  const s = table([[tile, num('cay', 1), num('cay', 2)], [num('cay', 5)], [num('cay', 6)]], [corner(num('cay', 3)), corner(num('simit', 8))], plenty());
  const next = applyAction(s, { type: 'play', tileId: tile.id, corner: 1, suit: 'nazar' }).state;
  assert.deepEqual(next.seats.map((p) => p.hand.length), [2, 2, 2]);
  assert.equal(next.corners[1].suit, 'nazar');
  assert.throws(() => applyAction(s, { type: 'play', tileId: tile.id, corner: 1 }), /needs a suit/);
});

test('a handoff moves one tile along and keeps hand sizes', () => {
  const tile = special('handoff', 'cay');
  const s = table([[tile, num('cay', 1), num('cay', 2)], [num('simit', 5)], [num('nazar', 6)]], [corner(num('cay', 3)), corner(num('simit', 8))], plenty());
  const next = applyAction(s, { type: 'play', tileId: tile.id, corner: 0 }).state;
  assert.deepEqual(next.seats.map((p) => p.hand.length), [2, 1, 1]);
  assert.equal(next.seats[2].hand[0].id, s.seats[1].hand[0].id);
  assert.ok(next.seats[0].hand.some((c) => c.id === s.seats[2].hand[0].id));
});

test('a pair across the corners grants an optional extra play', () => {
  const five = num('cay', 5);
  const s = table([[five, num('cay', 1), num('cay', 2)], [num('cay', 7)]], [corner(num('cay', 3)), corner(num('simit', 5))], plenty());
  const step = applyAction(s, { type: 'play', tileId: five.id, corner: 0 });
  assert.equal(step.state.phase, 'bonus');
  assert.equal(step.state.turn, 0);
  assert.ok(!canDraw(step.state));
  assert.equal(applyAction(step.state, { type: 'pass' }).state.turn, 1);
});

test('a drawn tile may be played or kept, and an unplayable one ends the turn', () => {
  const base = (drawn: Tile) => table([[num('nazar', 1), num('nazar', 2)], [num('cay', 7)]], [corner(num('cay', 3)), corner(num('simit', 5))], [drawn]);
  const good = applyAction(base(num('cay', 8)), { type: 'draw' }).state;
  assert.equal(good.phase, 'drawn');
  assert.deepEqual(legalMoves(good).map((m) => m.tile.id), [good.drawnTileId]);
  assert.ok(canPass(good));
  assert.equal(applyAction(base(num('kahve', 8)), { type: 'draw' }).state.turn, 1);
});

test('a forgotten knock costs two tiles, a timely one costs nothing', () => {
  const one = num('cay', 1);
  const s = table([[one, num('cay', 2)], [num('cay', 7), num('cay', 8)]], [corner(num('cay', 3)), corner(num('simit', 5))], plenty());
  const down = applyAction(s, { type: 'play', tileId: one.id, corner: 0 }).state;
  assert.equal(down.knockOwedBy, 0);
  const reply = { type: 'play', tileId: down.seats[1].hand[0].id, corner: 0 } as const;
  assert.equal(applyAction(down, reply).state.seats[0].hand.length, 3);
  const knocked = applyAction(down, { type: 'knock', seat: 0 }).state;
  assert.equal(applyAction(knocked, reply).state.seats[0].hand.length, 1);
  assert.throws(() => applyAction(knocked, { type: 'knock', seat: 0 }));
});

test('emptying the hand ends the round and scores what rivals still hold', () => {
  const last = num('cay', 1);
  const rival = [num('cay', 7), special('spoon', 'cay'), special('okey')];
  const s = table([[last], rival], [corner(num('cay', 3)), corner(num('simit', 5))], plenty());
  const end = applyAction(s, { type: 'play', tileId: last.id, corner: 0 }).state;
  assert.equal(end.phase, 'over');
  assert.equal(end.winner, 0);
  assert.equal(handPoints(rival), 37);
  assert.deepEqual(end.seats.map((p) => p.score), [0, 37]);
  assert.throws(() => applyAction(end, { type: 'draw' }));
});

test('a round nobody can move in ends in favour of the lightest hand', () => {
  let s = table([[num('nazar', 8)], [num('nazar', 2)]], [corner(num('cay', 3)), corner(num('simit', 5))]);
  assert.ok(!canDraw(s));
  s = applyAction(s, { type: 'pass' }).state;
  s = applyAction(s, { type: 'pass' }).state;
  assert.equal(s.phase, 'over');
  assert.equal(s.winner, 1);
});

test('a long match ends at the limit and the lowest penalty wins', () => {
  const s = table([[], []], [corner(num('cay', 3)), corner(num('simit', 5))], [], {
    phase: 'over', winner: 0, seats: [{ hand: [], score: 60 }, { hand: [], score: 99 }],
  });
  assert.ok(isMatchOver(s, 'single'));
  assert.ok(!isMatchOver(s, 'long'));
  const done = { ...s, seats: [{ hand: [], score: 60 }, { hand: [], score: 104 }] };
  assert.ok(isMatchOver(done, 'long'));
  assert.equal(matchWinner(done), 0);
});

test('bots never cheat, lose a tile, or loop, and a seed replays identically', () => {
  const levels: Difficulty[] = ['easy', 'medium', 'hard'];
  const playOut = (seed: number) => {
    const random = seededRandom(seed);
    let s = startRound({ seatCount: 2 + (seed % 3), seed });
    for (let i = 0; s.phase !== 'over'; i++) {
      assert.ok(i < 3000, `seed ${seed} never ended`);
      const level = levels[(s.turn + seed) % 3];
      s = applyAction(s, chooseAction(s, level, random)).state;
      // Bots knock as often as they do in the app; without it every hand keeps refilling.
      if (s.knockOwedBy !== null && random() < KNOCK_MEMORY[level]) {
        s = applyAction(s, { type: 'knock', seat: s.knockOwedBy }).state;
      }
      const ids = allTiles(s).map((c) => c.id);
      assert.equal(ids.length, DECK_SIZE);
      assert.equal(new Set(ids).size, DECK_SIZE);
    }
    return JSON.stringify(s);
  };
  for (let seed = 1; seed <= 500; seed++) playOut(seed);
  assert.equal(playOut(77), playOut(77));
});
