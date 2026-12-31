import { EdgeInsets } from 'react-native-safe-area-context';
import { CARD_RATIO } from './CardFace';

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
  readonly rivals: Rect;
  readonly doors: readonly [Rect, Rect];
  readonly doorCardWidth: number;
  /** Where the wall stops and the terrazzo starts. */
  readonly floorY: number;
  readonly controls: Rect;
  readonly deck: Rect;
  readonly hand: Rect;
  readonly cardWidth: number;
}

const MAX_STAGE = 560;
const MARGIN = 16;
const ROW_LIMIT = 7;
const ROW_STEP = 0.6;
const PLAYABLE_LIFT = 12;

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/** Positions for the whole table in window coordinates, so cards can fly between any two places. */
export function tableLayout(width: number, height: number, insets: EdgeInsets): TableLayout {
  const stage = Math.min(width, MAX_STAGE);
  const left = (width - stage) / 2 + MARGIN;
  const inner = stage - MARGIN * 2;

  const cardWidth = clamp(Math.min(stage * 0.185, height * 0.092), 54, 92);
  const cardHeight = cardWidth * CARD_RATIO;
  const handHeight = cardHeight * (1 + ROW_STEP) + PLAYABLE_LIFT;
  const bottom = height - Math.max(insets.bottom, 10);
  const hand: Rect = { x: left, y: bottom - handHeight, width: inner, height: handHeight };

  const controlsHeight = 78;
  const controls: Rect = { x: left, y: hand.y - controlsHeight - 6, width: inner, height: controlsHeight };
  const deckWidth = (controlsHeight - 8) / CARD_RATIO;
  const deck: Rect = { x: left, y: controls.y + 4, width: deckWidth, height: controlsHeight - 8 };

  const bar: Rect = { x: left, y: insets.top + 4, width: inner, height: 44 };
  const rivals: Rect = { x: left, y: bar.y + bar.height, width: inner, height: 92 };

  const floorY = controls.y - 8;
  const gap = 18;
  const doorTop = rivals.y + rivals.height + 14;
  const doorHeight = floorY - doorTop;
  const doorWidth = Math.min((inner - gap) / 2, doorHeight * 0.72);
  const doorsLeft = left + (inner - doorWidth * 2 - gap) / 2;
  const door = (index: number): Rect => ({
    x: doorsLeft + index * (doorWidth + gap),
    y: doorTop,
    width: doorWidth,
    height: doorHeight,
  });
  const doorCardWidth = Math.min(doorWidth * 0.66, (doorHeight - 64) / CARD_RATIO, 150);

  return { bar, rivals, doors: [door(0), door(1)], doorCardWidth, floorY, controls, deck, hand, cardWidth };
}

export const center = (rect: Rect): Point => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });

/** Centre of the card hanging on a door, leaving room for the enamel plate above it. */
export const doorCardCenter = (door: Rect): Point => ({ x: door.x + door.width / 2, y: door.y + door.height / 2 + 14 });

export function seatCenter(layout: TableLayout, seat: number, seatCount: number): Point {
  if (seat === 0) return center(layout.hand);
  const slot = layout.rivals.width / (seatCount - 1);
  return { x: layout.rivals.x + slot * (seat - 0.5), y: layout.rivals.y + 32 };
}

/** Top-left corner of each card in the hand. A second row opens once one row gets too tight to tap. */
export function handSlots(layout: TableLayout, count: number): Point[] {
  const { hand, cardWidth } = layout;
  const cardHeight = cardWidth * CARD_RATIO;
  const twoRows = count > ROW_LIMIT;
  const perRow = twoRows ? Math.ceil(count / 2) : count;
  return Array.from({ length: count }, (_, i) => {
    const row = twoRows && i >= perRow ? 1 : 0;
    const inRow = row === 0 ? perRow : count - perRow;
    const step = inRow > 1 ? Math.min(cardWidth + 6, (hand.width - cardWidth) / (inRow - 1)) : 0;
    const start = hand.x + (hand.width - (cardWidth + step * (inRow - 1))) / 2;
    const y = twoRows
      ? hand.y + PLAYABLE_LIFT + row * cardHeight * ROW_STEP
      : hand.y + (hand.height - cardHeight) / 2 + PLAYABLE_LIFT / 2;
    return { x: start + step * (row === 0 ? i : i - perRow), y };
  });
}

export { PLAYABLE_LIFT };
