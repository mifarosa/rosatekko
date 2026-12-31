import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseAction, Difficulty } from '../src/engine/bot';
import { buildDeck, handPoints } from '../src/engine/deck';
import { applyAction, canDraw, canPass, canPlayOn, legalMoves, startRound, topCard } from '../src/engine/game';
import { isMatchOver, matchWinner } from '../src/engine/match';
import { nextRandom, shuffle } from '../src/engine/rng';
import { Card, Door, GameState, Kind, Suit } from '../src/engine/types';

const DECK_SIZE = buildDeck().length;

let nextId = 1000;
const num = (suit: Suit, value: number): Card => ({ id: nextId++, kind: 'number', suit, value });
const special = (kind: Kind, suit: Suit | null = null): Card => ({ id: nextId++, kind, suit, value: null });
const door = (card: Card, suit = card.suit as Suit, lockedFor: number | null = null): Door => ({ cards: [card], suit, lockedFor });

function table(hands: Card[][], doors: [Door, Door], stairs: Card[] = [], extra: Partial<GameState> = {}): GameState {
  return {
    seats: hands.map((hand) => ({ hand, score: 0 })),
    doors, stairs, turn: 0, phase: 'play', drawnCardId: null, bellOwedBy: null,
    idlePasses: 0, round: 1, winner: null, rng: 1, ...extra,
  };
}

const plenty = () => Array.from({ length: 20 }, (_, i) => num('semsiye', (i % 8) + 1));
const allCards = (s: GameState) => [...s.stairs, ...s.doors.flatMap((d) => d.cards), ...s.seats.flatMap((p) => p.hand)];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    const roll = nextRandom(s);
    s = roll.state;
    return roll.value;
  };
}

test('deck has 92 cards with unique ids', () => {
  assert.equal(DECK_SIZE, 92);
  assert.equal(new Set(buildDeck().map((c) => c.id)).size, 92);
});

test('shuffle is uniform over a 4 card deck', () => {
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

test('doors open on numbers that differ in suit and value', () => {
  for (let seed = 0; seed < 300; seed++) {
    const [a, b] = startRound({ seatCount: 4, seed }).doors.map(topCard);
    assert.equal(a.kind, 'number');
    assert.equal(b.kind, 'number');
    assert.notEqual(a.suit, b.suit);
    assert.notEqual(a.value, b.value);
  }
});

test('a card matches a door by suit, value or kind', () => {
  const s = table([[], []], [door(num('cay', 3)), door(special('lock', 'terlik'))]);
  assert.ok(canPlayOn(s, num('cay', 7), 0));
  assert.ok(canPlayOn(s, num('kolonya', 3), 0));
  assert.ok(!canPlayOn(s, num('kolonya', 4), 0));
  assert.ok(canPlayOn(s, special('lock', 'semsiye'), 1));
  assert.ok(!canPlayOn(s, special('draft', 'semsiye'), 1));
  assert.ok(canPlayOn(s, special('goldday'), 1));
});

test('a lock closes the door for exactly one turn and only the janitor ignores it', () => {
  const lock = special('lock', 'cay');
  const start = table(
    [[lock, num('cay', 1), num('cay', 2)], [num('cay', 5), num('terlik', 5)], [num('cay', 6), num('cay', 7)]],
    [door(num('cay', 3)), door(num('terlik', 8))], plenty(),
  );
  const locked = applyAction(start, { type: 'play', cardId: lock.id, door: 0 }).state;
  assert.equal(locked.doors[0].lockedFor, 1);
  assert.ok(!canPlayOn(locked, num('cay', 5), 0));
  assert.ok(!canPlayOn(locked, special('goldday'), 0));
  assert.ok(canPlayOn(locked, special('janitor'), 0));
  const after = applyAction(locked, { type: 'play', cardId: locked.seats[1].hand[1].id, door: 1 }).state;
  assert.equal(after.turn, 2);
  assert.equal(after.doors[0].lockedFor, null);
  assert.ok(canPlayOn(after, num('cay', 6), 0));
});

test('cousins give two cards to the next seat, which still plays', () => {
  const card = special('cousins', 'cay');
  const s = table([[card, num('cay', 1), num('cay', 2)], [num('cay', 5)]], [door(num('cay', 3)), door(num('terlik', 8))], plenty());
  const next = applyAction(s, { type: 'play', cardId: card.id, door: 0 }).state;
  assert.equal(next.seats[1].hand.length, 3);
  assert.equal(next.turn, 1);
  assert.equal(next.phase, 'play');
});

test('gold day gives one card to every rival and sets the suit', () => {
  const card = special('goldday');
  const s = table([[card, num('cay', 1), num('cay', 2)], [num('cay', 5)], [num('cay', 6)]], [door(num('cay', 3)), door(num('terlik', 8))], plenty());
  const next = applyAction(s, { type: 'play', cardId: card.id, door: 1, suit: 'kolonya' }).state;
  assert.deepEqual(next.seats.map((p) => p.hand.length), [2, 2, 2]);
  assert.equal(next.doors[1].suit, 'kolonya');
  assert.throws(() => applyAction(s, { type: 'play', cardId: card.id, door: 1 }), /needs a suit/);
});

test('a draft moves one card along and keeps hand sizes', () => {
  const card = special('draft', 'cay');
  const s = table([[card, num('cay', 1), num('cay', 2)], [num('terlik', 5)], [num('kolonya', 6)]], [door(num('cay', 3)), door(num('terlik', 8))], plenty());
  const next = applyAction(s, { type: 'play', cardId: card.id, door: 0 }).state;
  assert.deepEqual(next.seats.map((p) => p.hand.length), [2, 1, 1]);
  assert.equal(next.seats[2].hand[0].id, s.seats[1].hand[0].id);
  assert.ok(next.seats[0].hand.some((c) => c.id === s.seats[2].hand[0].id));
});

test('matching numbers on both doors grant an optional extra play', () => {
  const five = num('cay', 5);
  const s = table([[five, num('cay', 1), num('cay', 2)], [num('cay', 7)]], [door(num('cay', 3)), door(num('terlik', 5))], plenty());
  const step = applyAction(s, { type: 'play', cardId: five.id, door: 0 });
  assert.equal(step.state.phase, 'bonus');
  assert.equal(step.state.turn, 0);
  assert.ok(!canDraw(step.state));
  assert.equal(applyAction(step.state, { type: 'pass' }).state.turn, 1);
});

test('a drawn card may be played or kept, and an unplayable one ends the turn', () => {
  const base = (drawn: Card) => table([[num('kolonya', 1), num('kolonya', 2)], [num('cay', 7)]], [door(num('cay', 3)), door(num('terlik', 5))], [drawn]);
  const good = applyAction(base(num('cay', 8)), { type: 'draw' }).state;
  assert.equal(good.phase, 'drawn');
  assert.deepEqual(legalMoves(good).map((m) => m.card.id), [good.drawnCardId]);
  assert.ok(canPass(good));
  assert.equal(applyAction(base(num('semsiye', 8)), { type: 'draw' }).state.turn, 1);
});

test('a forgotten bell costs two cards, a rung one costs nothing', () => {
  const one = num('cay', 1);
  const s = table([[one, num('cay', 2)], [num('cay', 7), num('cay', 8)]], [door(num('cay', 3)), door(num('terlik', 5))], plenty());
  const down = applyAction(s, { type: 'play', cardId: one.id, door: 0 }).state;
  assert.equal(down.bellOwedBy, 0);
  const reply = { type: 'play', cardId: down.seats[1].hand[0].id, door: 0 } as const;
  assert.equal(applyAction(down, reply).state.seats[0].hand.length, 3);
  const rung = applyAction(down, { type: 'ring', seat: 0 }).state;
  assert.equal(applyAction(rung, reply).state.seats[0].hand.length, 1);
  assert.throws(() => applyAction(rung, { type: 'ring', seat: 0 }));
});

test('emptying the hand ends the round and scores what rivals still hold', () => {
  const last = num('cay', 1);
  const rival = [num('cay', 7), special('lock', 'cay'), special('janitor')];
  const s = table([[last], rival], [door(num('cay', 3)), door(num('terlik', 5))], plenty());
  const end = applyAction(s, { type: 'play', cardId: last.id, door: 0 }).state;
  assert.equal(end.phase, 'over');
  assert.equal(end.winner, 0);
  assert.equal(handPoints(rival), 37);
  assert.deepEqual(end.seats.map((p) => p.score), [0, 37]);
  assert.throws(() => applyAction(end, { type: 'draw' }));
});

test('a round nobody can move in ends in favour of the lightest hand', () => {
  let s = table([[num('kolonya', 8)], [num('kolonya', 2)]], [door(num('cay', 3)), door(num('terlik', 5))]);
  assert.ok(!canDraw(s));
  s = applyAction(s, { type: 'pass' }).state;
  s = applyAction(s, { type: 'pass' }).state;
  assert.equal(s.phase, 'over');
  assert.equal(s.winner, 1);
});

test('a long match ends at the limit and the lowest penalty wins', () => {
  const s = table([[], []], [door(num('cay', 3)), door(num('terlik', 5))], [], {
    phase: 'over', winner: 0, seats: [{ hand: [], score: 60 }, { hand: [], score: 99 }],
  });
  assert.ok(isMatchOver(s, 'single'));
  assert.ok(!isMatchOver(s, 'long'));
  const done = { ...s, seats: [{ hand: [], score: 60 }, { hand: [], score: 104 }] };
  assert.ok(isMatchOver(done, 'long'));
  assert.equal(matchWinner(done), 0);
});

test('bots never cheat, lose a card, or loop, and a seed replays identically', () => {
  const levels: Difficulty[] = ['easy', 'medium', 'hard'];
  const playOut = (seed: number) => {
    const random = seededRandom(seed);
    let s = startRound({ seatCount: 2 + (seed % 3), seed });
    for (let i = 0; s.phase !== 'over'; i++) {
      assert.ok(i < 3000, `seed ${seed} never ended`);
      s = applyAction(s, chooseAction(s, levels[(s.turn + seed) % 3], random)).state;
      const ids = allCards(s).map((c) => c.id);
      assert.equal(ids.length, DECK_SIZE);
      assert.equal(new Set(ids).size, DECK_SIZE);
    }
    return JSON.stringify(s);
  };
  for (let seed = 1; seed <= 500; seed++) playOut(seed);
  assert.equal(playOut(77), playOut(77));
});
