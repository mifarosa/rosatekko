import { buildDeck, handPoints } from './deck';
import { randomInt, shuffle } from './rng';
import { Action, Card, Door, DoorIndex, DrawReason, GameEvent, GameState, Move, Seat, Suit } from './types';

export const HAND_SIZE = 7;
export const MIN_SEATS = 2;
export const MAX_SEATS = 4;
const BELL_PENALTY = 2;
const COUSINS_DRAW = 2;

export interface Step {
  readonly state: GameState;
  readonly events: readonly GameEvent[];
}

const DOORS: readonly DoorIndex[] = [0, 1];

export const topCard = (door: Door): Card => door.cards[door.cards.length - 1];

export const nextSeat = (state: GameState, from: number = state.turn): number =>
  (from + 1) % state.seats.length;

export function startRound(options: {
  seatCount: number;
  seed: number;
  scores?: readonly number[];
  round?: number;
  firstSeat?: number;
}): GameState {
  const { seatCount, seed, scores, round = 1, firstSeat = 0 } = options;
  if (seatCount < MIN_SEATS || seatCount > MAX_SEATS) throw new Error(`Unsupported seat count: ${seatCount}`);

  const mixed = shuffle(buildDeck(), seed | 0);
  const cards = mixed.items;
  const seats: Seat[] = Array.from({ length: seatCount }, (_, i) => ({
    hand: cards.splice(0, HAND_SIZE),
    score: scores?.[i] ?? 0,
  }));

  // Doors open on plain numbers of different suits so no effect fires before the first turn.
  const first = takeFirst(cards, (c) => c.kind === 'number');
  const second = takeFirst(cards, (c) => c.kind === 'number' && c.suit !== first.suit && c.value !== first.value);

  return {
    seats,
    stairs: cards,
    doors: [openDoor(first), openDoor(second)],
    turn: firstSeat % seatCount,
    phase: 'play',
    drawnCardId: null,
    bellOwedBy: null,
    idlePasses: 0,
    round,
    winner: null,
    rng: mixed.state,
  };
}

function takeFirst(cards: Card[], accept: (card: Card) => boolean): Card {
  const index = cards.findIndex(accept);
  if (index < 0) throw new Error('No card available to open a door');
  return cards.splice(index, 1)[0];
}

const openDoor = (card: Card): Door => ({ cards: [card], suit: card.suit as Suit, lockedFor: null });

export function canPlayOn(state: GameState, card: Card, doorIndex: DoorIndex): boolean {
  const door = state.doors[doorIndex];
  if (card.kind === 'janitor') return true;
  if (door.lockedFor === state.turn) return false;
  if (card.kind === 'goldday' || card.suit === door.suit) return true;
  const top = topCard(door);
  return card.kind === 'number' ? card.value === top.value : card.kind === top.kind;
}

/** Every legal play for the active seat, honouring the "only the drawn card" rule. */
export function legalMoves(state: GameState): Move[] {
  if (state.phase === 'over') return [];
  const hand = state.seats[state.turn].hand;
  const usable = state.phase === 'drawn' ? hand.filter((c) => c.id === state.drawnCardId) : hand;
  return usable.flatMap((card) =>
    DOORS.filter((door) => canPlayOn(state, card, door)).map((door) => ({ card, door })),
  );
}

export const canDraw = (state: GameState): boolean => state.phase === 'play' && cardsLeftToDraw(state) > 0;

export const canPass = (state: GameState): boolean =>
  state.phase === 'drawn' || state.phase === 'bonus' || (state.phase === 'play' && cardsLeftToDraw(state) === 0);

const cardsLeftToDraw = (state: GameState): number =>
  state.stairs.length + state.doors.reduce((sum, door) => sum + door.cards.length - 1, 0);

/** Pure transition. Throws on an illegal action, so callers never see a half-applied move. */
export function applyAction(state: GameState, action: Action): Step {
  if (state.phase === 'over') throw new Error('The round is over');
  const events: GameEvent[] = [];
  if (action.type === 'ring') return ring(state, action.seat);

  // Acting is what makes a forgotten bell too late.
  const settled = settleBell(state, events);
  switch (action.type) {
    case 'play':
      return { state: play(settled, action, events), events };
    case 'draw':
      return { state: draw(settled, events), events };
    case 'pass':
      return { state: pass(settled, events), events };
  }
}

function ring(state: GameState, seat: number): Step {
  if (state.bellOwedBy !== seat) throw new Error('This seat does not owe a bell');
  return { state: { ...state, bellOwedBy: null }, events: [{ type: 'rang', seat }] };
}

function settleBell(state: GameState, events: GameEvent[]): GameState {
  const seat = state.bellOwedBy;
  if (seat === null || seat === state.turn) return state;
  return { ...give(state, seat, BELL_PENALTY, 'bell', events), bellOwedBy: null };
}

function play(state: GameState, action: Extract<Action, { type: 'play' }>, events: GameEvent[]): GameState {
  const seat = state.turn;
  const move = legalMoves(state).find((m) => m.card.id === action.cardId && m.door === action.door);
  if (!move) throw new Error('Illegal play');
  const { card, door } = move;
  const suit = card.suit ?? action.suit;
  if (!suit) throw new Error('A suitless card needs a suit');

  const hand = state.seats[seat].hand.filter((c) => c.id !== card.id);
  const placed: Door = { cards: [...state.doors[door].cards, card], suit, lockedFor: null };
  let next: GameState = {
    ...withHand(state, seat, hand),
    doors: door === 0 ? [placed, state.doors[1]] : [state.doors[0], placed],
    drawnCardId: null,
    idlePasses: 0,
    bellOwedBy: hand.length === 1 ? seat : null,
  };
  events.push({ type: 'played', seat, card, door, suit });

  // An empty home ends the round before the last card's effect resolves.
  if (hand.length === 0) return finish(next, seat, events);

  next = resolveEffect(next, card, door, events);
  const bonus: GameState = { ...next, phase: 'bonus' };
  const doubled = card.kind === 'number' && topCard(next.doors[0]).value === topCard(next.doors[1]).value;
  if (!doubled || legalMoves(bonus).length === 0) return endTurn(next);
  events.push({ type: 'bonus', seat });
  return bonus;
}

function resolveEffect(state: GameState, card: Card, door: DoorIndex, events: GameEvent[]): GameState {
  const target = nextSeat(state);
  switch (card.kind) {
    case 'lock': {
      events.push({ type: 'locked', door, seat: target });
      return mapDoors(state, (d, i) => (i === door ? { ...d, lockedFor: target } : d));
    }
    case 'cousins':
      return give(state, target, COUSINS_DRAW, 'cousins', events);
    case 'goldday':
      return state.seats.reduce((s, _, i) => (i === state.turn ? s : give(s, i, 1, 'goldday', events)), state);
    case 'draft':
      return passCardsAlong(state, events);
    default:
      return state;
  }
}

function passCardsAlong(state: GameState, events: GameEvent[]): GameState {
  let rng = state.rng;
  const picked = state.seats.map((seat) => {
    const roll = randomInt(rng, seat.hand.length);
    rng = roll.state;
    return seat.hand[roll.value];
  });
  const count = state.seats.length;
  const seats = state.seats.map((seat, i) => ({
    ...seat,
    hand: [...seat.hand.filter((c) => c.id !== picked[i].id), picked[(i + count - 1) % count]],
  }));
  events.push({ type: 'drafted' });
  return { ...state, seats, rng };
}

function draw(state: GameState, events: GameEvent[]): GameState {
  if (!canDraw(state)) throw new Error('Cannot draw now');
  const next = give(state, state.turn, 1, 'turn', events);
  const hand = next.seats[state.turn].hand;
  const drawn = hand[hand.length - 1];
  const after: GameState = { ...next, phase: 'drawn', drawnCardId: drawn.id, idlePasses: 0 };
  return legalMoves(after).length > 0 ? after : endTurn(after);
}

function pass(state: GameState, events: GameEvent[]): GameState {
  if (!canPass(state)) throw new Error('Cannot pass now');
  events.push({ type: 'passed', seat: state.turn });
  const idlePasses = state.phase === 'play' ? state.idlePasses + 1 : 0;
  if (idlePasses >= state.seats.length) {
    // Nobody can move and there is nothing left to draw: the lightest hand wins.
    const points = state.seats.map((s) => handPoints(s.hand));
    return finish(state, points.indexOf(Math.min(...points)), events);
  }
  return endTurn({ ...state, idlePasses });
}

function endTurn(state: GameState): GameState {
  const unlocked = mapDoors(state, (d) => (d.lockedFor === state.turn ? { ...d, lockedFor: null } : d));
  return { ...unlocked, turn: nextSeat(state), phase: 'play', drawnCardId: null };
}

function finish(state: GameState, winner: number, events: GameEvent[]): GameState {
  const penalties = state.seats.map((s, i) => (i === winner ? 0 : handPoints(s.hand)));
  events.push({ type: 'roundOver', winner, penalties });
  return {
    ...state,
    seats: state.seats.map((s, i) => ({ ...s, score: s.score + penalties[i] })),
    phase: 'over',
    winner,
    drawnCardId: null,
    bellOwedBy: null,
  };
}

/** Moves up to `count` cards from the stairs to a hand, refilling the stairs when they run out. */
function give(state: GameState, seat: number, count: number, reason: DrawReason, events: GameEvent[]): GameState {
  let current = state;
  const drawn: Card[] = [];
  while (drawn.length < count) {
    if (current.stairs.length === 0) {
      current = refillStairs(current);
      if (current.stairs.length === 0) break;
      events.push({ type: 'reshuffled' });
    }
    drawn.push(current.stairs[current.stairs.length - 1]);
    current = { ...current, stairs: current.stairs.slice(0, -1) };
  }
  if (drawn.length === 0) return current;
  events.push({ type: 'drew', seat, cards: drawn, reason });
  return withHand(current, seat, [...current.seats[seat].hand, ...drawn]);
}

function refillStairs(state: GameState): GameState {
  const buried = state.doors.flatMap((door) => door.cards.slice(0, -1));
  const mixed = shuffle(buried, state.rng);
  return {
    ...mapDoors(state, (door) => ({ ...door, cards: [topCard(door)] })),
    stairs: mixed.items,
    rng: mixed.state,
  };
}

const mapDoors = (state: GameState, change: (door: Door, index: DoorIndex) => Door): GameState => ({
  ...state,
  doors: [change(state.doors[0], 0), change(state.doors[1], 1)],
});

const withHand = (state: GameState, seat: number, hand: readonly Card[]): GameState => ({
  ...state,
  seats: state.seats.map((s, i) => (i === seat ? { ...s, hand } : s)),
});
