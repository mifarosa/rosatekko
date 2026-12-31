export const SUITS = ['cay', 'simit', 'nazar', 'kahve'] as const;
export type Suit = (typeof SUITS)[number];

/**
 * number   plain tile, matched by suit or value
 * spoon    closes the corner it lands on for the next player's turn
 * kibitz   next player takes two tiles, then still plays
 * handoff  everyone hands one random tile to the next player
 * okey     goes on any corner, even a closed one, and sets its suit
 * teas     goes on any open corner, sets its suit, everyone else takes a tile
 */
export type Kind = 'number' | 'spoon' | 'kibitz' | 'handoff' | 'okey' | 'teas';

export interface Tile {
  readonly id: number;
  readonly kind: Kind;
  /** null for the two suitless kinds (okey, teas). */
  readonly suit: Suit | null;
  /** 1-13 for number tiles, otherwise null. */
  readonly value: number | null;
}

export type CornerIndex = 0 | 1;

export interface Corner {
  /** Bottom to top. The last tile is the one to match. */
  readonly tiles: readonly Tile[];
  /** Suit to match; differs from the top tile only after a suitless tile. */
  readonly suit: Suit;
  /** Seat that cannot use this corner on its turn, or null when open. */
  readonly closedFor: number | null;
}

export interface Seat {
  readonly hand: readonly Tile[];
  readonly score: number;
}

/**
 * play   the active seat must play or draw
 * drawn  the active seat just drew and may play that tile or pass
 * bonus  the tile made a pair with the other corner, so the seat may play again or pass
 * over   the round has ended
 */
export type Phase = 'play' | 'drawn' | 'bonus' | 'over';

export interface GameState {
  readonly seats: readonly Seat[];
  readonly stock: readonly Tile[];
  readonly corners: readonly [Corner, Corner];
  readonly turn: number;
  readonly phase: Phase;
  readonly drawnTileId: number | null;
  /** Seat that is down to one tile and has not knocked on the table yet. */
  readonly knockOwedBy: number | null;
  /** Passes in a row, used to end a round that nobody can move in. */
  readonly idlePasses: number;
  readonly round: number;
  readonly winner: number | null;
  readonly rng: number;
}

export type Action =
  | { readonly type: 'play'; readonly tileId: number; readonly corner: CornerIndex; readonly suit?: Suit }
  | { readonly type: 'draw' }
  | { readonly type: 'pass' }
  | { readonly type: 'knock'; readonly seat: number };

export type DrawReason = 'turn' | 'kibitz' | 'teas' | 'knock';

export type GameEvent =
  | { readonly type: 'played'; readonly seat: number; readonly tile: Tile; readonly corner: CornerIndex; readonly suit: Suit }
  | { readonly type: 'drew'; readonly seat: number; readonly tiles: readonly Tile[]; readonly reason: DrawReason }
  | { readonly type: 'closed'; readonly corner: CornerIndex; readonly seat: number }
  | { readonly type: 'handedOff' }
  | { readonly type: 'bonus'; readonly seat: number }
  | { readonly type: 'knocked'; readonly seat: number }
  | { readonly type: 'passed'; readonly seat: number }
  | { readonly type: 'reshuffled' }
  | { readonly type: 'roundOver'; readonly winner: number; readonly penalties: readonly number[] };

export interface Move {
  readonly tile: Tile;
  readonly corner: CornerIndex;
}
