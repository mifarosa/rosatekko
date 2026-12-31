import { buildDeck, handPoints } from './deck';
import { randomInt, shuffle } from './rng';
import { Action, Tile, Corner, CornerIndex, DrawReason, GameEvent, GameState, Move, Seat, Suit } from './types';

export const HAND_SIZE = 7;
export const MIN_SEATS = 2;
export const MAX_SEATS = 4;
const KNOCK_PENALTY = 2;
const KIBITZ_DRAW = 2;

export interface Step {
  readonly state: GameState;
  readonly events: readonly GameEvent[];
}

const CORNERS: readonly CornerIndex[] = [0, 1];

export const topTile = (corner: Corner): Tile => corner.tiles[corner.tiles.length - 1];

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
  const tiles = mixed.items;
  const seats: Seat[] = Array.from({ length: seatCount }, (_, i) => ({
    hand: tiles.splice(0, HAND_SIZE),
    score: scores?.[i] ?? 0,
  }));

  // Corners open on plain numbers of different suits so no effect fires before the first turn.
  const first = takeFirst(tiles, (c) => c.kind === 'number');
  const second = takeFirst(tiles, (c) => c.kind === 'number' && c.suit !== first.suit && c.value !== first.value);

  return {
    seats,
    stock: tiles,
    corners: [openCorner(first), openCorner(second)],
    turn: firstSeat % seatCount,
    phase: 'play',
    drawnTileId: null,
    knockOwedBy: null,
    idlePasses: 0,
    round,
    winner: null,
    rng: mixed.state,
  };
}

function takeFirst(tiles: Tile[], accept: (tile: Tile) => boolean): Tile {
  const index = tiles.findIndex(accept);
  if (index < 0) throw new Error('No tile available to open a corner');
  return tiles.splice(index, 1)[0];
}

const openCorner = (tile: Tile): Corner => ({ tiles: [tile], suit: tile.suit as Suit, closedFor: null });

export function canPlayOn(state: GameState, tile: Tile, cornerIndex: CornerIndex): boolean {
  const corner = state.corners[cornerIndex];
  if (tile.kind === 'okey') return true;
  if (corner.closedFor === state.turn) return false;
  if (tile.kind === 'teas' || tile.suit === corner.suit) return true;
  const top = topTile(corner);
  return tile.kind === 'number' ? tile.value === top.value : tile.kind === top.kind;
}

/** Every legal play for the active seat, honouring the "only the drawn tile" rule. */
export function legalMoves(state: GameState): Move[] {
  if (state.phase === 'over') return [];
  const hand = state.seats[state.turn].hand;
  const usable = state.phase === 'drawn' ? hand.filter((c) => c.id === state.drawnTileId) : hand;
  return usable.flatMap((tile) =>
    CORNERS.filter((corner) => canPlayOn(state, tile, corner)).map((corner) => ({ tile, corner })),
  );
}

export const canDraw = (state: GameState): boolean => state.phase === 'play' && tilesLeftToDraw(state) > 0;

export const canPass = (state: GameState): boolean =>
  state.phase === 'drawn' || state.phase === 'bonus' || (state.phase === 'play' && tilesLeftToDraw(state) === 0);

const tilesLeftToDraw = (state: GameState): number =>
  state.stock.length + state.corners.reduce((sum, corner) => sum + corner.tiles.length - 1, 0);

/** Pure transition. Throws on an illegal action, so callers never see a half-applied move. */
export function applyAction(state: GameState, action: Action): Step {
  if (state.phase === 'over') throw new Error('The round is over');
  const events: GameEvent[] = [];
  if (action.type === 'knock') return knock(state, action.seat);

  // Acting is what makes a forgotten knock too late.
  const settled = settleKnock(state, events);
  switch (action.type) {
    case 'play':
      return { state: play(settled, action, events), events };
    case 'draw':
      return { state: draw(settled, events), events };
    case 'pass':
      return { state: pass(settled, events), events };
  }
}

function knock(state: GameState, seat: number): Step {
  if (state.knockOwedBy !== seat) throw new Error('This seat does not owe a knock');
  return { state: { ...state, knockOwedBy: null }, events: [{ type: 'knocked', seat }] };
}

function settleKnock(state: GameState, events: GameEvent[]): GameState {
  const seat = state.knockOwedBy;
  if (seat === null || seat === state.turn) return state;
  return { ...give(state, seat, KNOCK_PENALTY, 'knock', events), knockOwedBy: null };
}

function play(state: GameState, action: Extract<Action, { type: 'play' }>, events: GameEvent[]): GameState {
  const seat = state.turn;
  const move = legalMoves(state).find((m) => m.tile.id === action.tileId && m.corner === action.corner);
  if (!move) throw new Error('Illegal play');
  const { tile, corner } = move;
  const suit = tile.suit ?? action.suit;
  if (!suit) throw new Error('A suitless tile needs a suit');

  const hand = state.seats[seat].hand.filter((c) => c.id !== tile.id);
  const placed: Corner = { tiles: [...state.corners[corner].tiles, tile], suit, closedFor: null };
  let next: GameState = {
    ...withHand(state, seat, hand),
    corners: corner === 0 ? [placed, state.corners[1]] : [state.corners[0], placed],
    drawnTileId: null,
    idlePasses: 0,
    knockOwedBy: hand.length === 1 ? seat : null,
  };
  events.push({ type: 'played', seat, tile, corner, suit });

  // An empty rack ends the round before the last tile's effect resolves.
  if (hand.length === 0) return finish(next, seat, events);

  next = resolveEffect(next, tile, corner, events);
  const bonus: GameState = { ...next, phase: 'bonus' };
  const doubled = tile.kind === 'number' && topTile(next.corners[0]).value === topTile(next.corners[1]).value;
  if (!doubled || legalMoves(bonus).length === 0) return endTurn(next);
  events.push({ type: 'bonus', seat });
  return bonus;
}

function resolveEffect(state: GameState, tile: Tile, corner: CornerIndex, events: GameEvent[]): GameState {
  const target = nextSeat(state);
  switch (tile.kind) {
    case 'spoon': {
      events.push({ type: 'closed', corner, seat: target });
      return mapCorners(state, (d, i) => (i === corner ? { ...d, closedFor: target } : d));
    }
    case 'kibitz':
      return give(state, target, KIBITZ_DRAW, 'kibitz', events);
    case 'teas':
      return state.seats.reduce((s, _, i) => (i === state.turn ? s : give(s, i, 1, 'teas', events)), state);
    case 'handoff':
      return passTilesAlong(state, events);
    default:
      return state;
  }
}

function passTilesAlong(state: GameState, events: GameEvent[]): GameState {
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
  events.push({ type: 'handedOff' });
  return { ...state, seats, rng };
}

function draw(state: GameState, events: GameEvent[]): GameState {
  if (!canDraw(state)) throw new Error('Cannot draw now');
  const next = give(state, state.turn, 1, 'turn', events);
  const hand = next.seats[state.turn].hand;
  const drawn = hand[hand.length - 1];
  const after: GameState = { ...next, phase: 'drawn', drawnTileId: drawn.id, idlePasses: 0 };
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
  const reopened = mapCorners(state, (d) => (d.closedFor === state.turn ? { ...d, closedFor: null } : d));
  return { ...reopened, turn: nextSeat(state), phase: 'play', drawnTileId: null };
}

function finish(state: GameState, winner: number, events: GameEvent[]): GameState {
  const penalties = state.seats.map((s, i) => (i === winner ? 0 : handPoints(s.hand)));
  events.push({ type: 'roundOver', winner, penalties });
  return {
    ...state,
    seats: state.seats.map((s, i) => ({ ...s, score: s.score + penalties[i] })),
    phase: 'over',
    winner,
    drawnTileId: null,
    knockOwedBy: null,
  };
}

/** Moves up to `count` tiles from the stock to a hand, refilling the stock when they run out. */
function give(state: GameState, seat: number, count: number, reason: DrawReason, events: GameEvent[]): GameState {
  let current = state;
  const drawn: Tile[] = [];
  while (drawn.length < count) {
    if (current.stock.length === 0) {
      current = refillStock(current);
      if (current.stock.length === 0) break;
      events.push({ type: 'reshuffled' });
    }
    drawn.push(current.stock[current.stock.length - 1]);
    current = { ...current, stock: current.stock.slice(0, -1) };
  }
  if (drawn.length === 0) return current;
  events.push({ type: 'drew', seat, tiles: drawn, reason });
  return withHand(current, seat, [...current.seats[seat].hand, ...drawn]);
}

function refillStock(state: GameState): GameState {
  const buried = state.corners.flatMap((corner) => corner.tiles.slice(0, -1));
  const mixed = shuffle(buried, state.rng);
  return {
    ...mapCorners(state, (corner) => ({ ...corner, tiles: [topTile(corner)] })),
    stock: mixed.items,
    rng: mixed.state,
  };
}

const mapCorners = (state: GameState, change: (corner: Corner, index: CornerIndex) => Corner): GameState => ({
  ...state,
  corners: [change(state.corners[0], 0), change(state.corners[1], 1)],
});

const withHand = (state: GameState, seat: number, hand: readonly Tile[]): GameState => ({
  ...state,
  seats: state.seats.map((s, i) => (i === seat ? { ...s, hand } : s)),
});
