import { EdgeInsets } from 'react-native-safe-area-context';
import { RACK_LIP } from './Rack';
import { TILE_RATIO } from './TileFace';

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface TableLayout {
  readonly bar: Rect;
  /** Far edge of the table; the neighbours sit behind it. */
  readonly tableY: number;
  readonly rivals: Rect;
  readonly corners: readonly [Rect, Rect];
  readonly cornerTileWidth: number;
  readonly stock: Rect;
  readonly controls: Rect;
  readonly rack: Rect;
  readonly tileWidth: number;
  readonly motif: { readonly x: number; readonly y: number; readonly radius: number };
}

export const PLAYABLE_LIFT = 10;
export const FACE_HEIGHT = 66;
export const CORNER_LABEL = 28;
const MAX_STAGE = 560;
const MARGIN = 12;
const RACK_PADDING = 14;
const TILE_GAP = 4;
const TILES_PER_SHELF = 6;

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/** Positions for the whole table in window coordinates, so tiles can fly between any two places. */
export function tableLayout(width: number, height: number, insets: EdgeInsets): TableLayout {
  const stage = Math.min(width, MAX_STAGE);
  const x = (width - stage) / 2 + MARGIN;
  const inner = stage - MARGIN * 2;

  const perTile = (inner - RACK_PADDING * 2 + TILE_GAP) / TILES_PER_SHELF - TILE_GAP;
  const tileWidth = clamp(Math.min(perTile, height * 0.078), 42, 76);
  const shelf = tileWidth * TILE_RATIO + PLAYABLE_LIFT + RACK_LIP + 4;
  const rackHeight = shelf * 2;
  const rack: Rect = { x, y: height - Math.max(insets.bottom, 10) - rackHeight, width: inner, height: rackHeight };
  const controls: Rect = { x, y: rack.y - 72, width: inner, height: 64 };

  const bar: Rect = { x, y: insets.top + 4, width: inner, height: 44 };
  const tableY = bar.y + bar.height + FACE_HEIGHT;
  const rivals: Rect = { x, y: tableY - FACE_HEIGHT, width: inner, height: FACE_HEIGHT + 60 };

  const top = rivals.y + rivals.height + 6;
  const space = controls.y - top;
  const stockWidth = clamp(inner * 0.17, 54, 72);
  const trayWidth = Math.min((inner - stockWidth - 40) / 2, 176);
  const cornerTileWidth = Math.min(trayWidth - 22, (space - CORNER_LABEL - 24) / TILE_RATIO);
  const trayHeight = cornerTileWidth * TILE_RATIO + 22 + CORNER_LABEL;
  const trayY = top + (space - trayHeight) / 2;
  const middle = x + inner / 2;
  const spread = stockWidth / 2 + 20;
  const corner = (left: number): Rect => ({ x: left, y: trayY, width: trayWidth, height: trayHeight });
  const stockHeight = stockWidth * TILE_RATIO;

  return {
    bar,
    tableY,
    rivals,
    corners: [corner(middle - spread - trayWidth), corner(middle + spread)],
    cornerTileWidth,
    stock: { x: middle - stockWidth / 2, y: trayY + CORNER_LABEL + (trayHeight - CORNER_LABEL - stockHeight) / 2, width: stockWidth, height: stockHeight },
    controls,
    rack,
    tileWidth,
    motif: { x: middle, y: top + space / 2, radius: Math.min(space / 2, stage * 0.47) },
  };
}

export const center = (rect: Rect): Point => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });

export const cornerTileCenter = (corner: Rect): Point => ({
  x: corner.x + corner.width / 2,
  y: corner.y + CORNER_LABEL + (corner.height - CORNER_LABEL) / 2,
});

export function seatCenter(layout: TableLayout, seat: number, seatCount: number): Point {
  if (seat === 0) return center(layout.rack);
  const slot = layout.rivals.width / (seatCount - 1);
  return { x: layout.rivals.x + slot * (seat - 0.5), y: layout.tableY + 8 };
}

/** Top-left corner of each tile on the rack. The upper shelf empties first. */
export function rackSlots(layout: TableLayout, count: number): Point[] {
  const { rack, tileWidth } = layout;
  const room = rack.width - RACK_PADDING * 2;
  const upper = count > TILES_PER_SHELF ? Math.ceil(count / 2) : 0;
  const foot = (row: number) => rack.y + (rack.height / 2) * (row + 1) - RACK_LIP - tileWidth * TILE_RATIO + 4;
  return Array.from({ length: count }, (_, i) => {
    const row = i < upper ? 0 : 1;
    const inRow = row === 0 ? upper : count - upper;
    const step = inRow > 1 ? Math.min(tileWidth + TILE_GAP, (room - tileWidth) / (inRow - 1)) : 0;
    const start = rack.x + (rack.width - tileWidth - step * (inRow - 1)) / 2;
    return { x: start + step * (row === 0 ? i : i - upper), y: foot(row) };
  });
}
