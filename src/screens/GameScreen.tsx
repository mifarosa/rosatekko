import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { buzz, playSound, soundFor } from '../app/feedback';
import { SavedGame, Settings } from '../app/storage';
import { nextRound, newMatch, TableStep, useTable } from '../app/useTable';
import { isSuitless } from '../engine/deck';
import { canDraw, canPass, legalMoves, nextSeat } from '../engine/game';
import { isMatchOver, matchWinner } from '../engine/match';
import { CornerIndex, GameState, Suit, Tile } from '../engine/types';
import { describe } from '../strings';
import { RoundButton } from '../ui/Buttons';
import { Controls, Stock } from '../ui/Controls';
import { Corner, SpoonAcross } from '../ui/Corner';
import { Hand, sortHand } from '../ui/Hand';
import { Label } from '../ui/Label';
import { center, cornerTileCenter, Point, rackSlots, seatCenter, TableLayout, tableLayout } from '../ui/layout';
import { CornerTile, Flight, FLIGHT_MS, FlightPlan } from '../ui/MovingTile';
import { RackBack, RackLips } from '../ui/Rack';
import { RivalFaces, RivalRacks } from '../ui/Rivals';
import { RoundResult } from '../ui/RoundResult';
import { SuitPicker } from '../ui/SuitPicker';
import { TableEdge, TableScene } from '../ui/TableScene';
import { colors } from '../ui/theme';
import { TILE_RATIO } from '../ui/TileFace';

interface Props {
  saved: SavedGame;
  settings: Settings;
  onSave: (state: GameState | null) => void;
  onMatchEnd: (won: boolean) => void;
  onLeave: () => void;
}

/** A tile waiting for the player to choose a corner, a colour, or both. */
interface Pending {
  readonly tile: Tile;
  readonly corner: CornerIndex | null;
}

const CORNERS: readonly CornerIndex[] = [0, 1];
const TILTS = [-3, 2.5, -1.5, 3.5, 1];
const FLIGHT_TILE = 34;

export function GameScreen({ saved, settings, onSave, onMatchEnd, onLeave }: Props) {
  const { setup } = saved;
  const { width, height } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const layout = useMemo(() => tableLayout(width, height, insets), [width, height, insets]);

  const { step, act, deal } = useTable(saved.state, setup, settings.autoKnock);
  const { state } = step;
  const [pending, setPending] = useState<Pending | null>(null);
  const flights = useFlights(step, layout);
  useStepFeedback(step);

  const myTurn = state.turn === 0 && state.phase !== 'over';
  const moves = useMemo(() => (myTurn ? legalMoves(state) : []), [state, myTurn]);
  const playable = useMemo(() => new Set(moves.map((m) => m.tile.id)), [moves]);
  const hand = useMemo(() => sortHand(state.seats[0].hand), [state]);

  useEffect(() => {
    onSave(isMatchOver(state, setup.length) ? null : state);
  }, [state, setup.length, onSave]);

  const reported = useRef(false);
  useEffect(() => {
    if (!isMatchOver(state, setup.length)) {
      reported.current = false;
    } else if (!reported.current) {
      reported.current = true;
      onMatchEnd(matchWinner(state) === 0);
    }
  }, [state, setup.length, onMatchEnd]);

  const commit = (tile: Tile, corner: CornerIndex, suit?: Suit) => {
    buzz('tap');
    setPending(null);
    act({ type: 'play', tileId: tile.id, corner, suit }, state);
  };

  const chooseCorner = (tile: Tile, corner: CornerIndex) => {
    if (isSuitless(tile)) setPending({ tile, corner });
    else commit(tile, corner);
  };

  const pressTile = (tile: Tile) => {
    if (pending?.tile.id === tile.id) return setPending(null);
    const options = moves.filter((m) => m.tile.id === tile.id);
    if (options.length === 1) chooseCorner(tile, options[0].corner);
    else if (options.length > 1) setPending({ tile, corner: null });
  };

  const choosingCorner = myTurn && pending !== null && pending.corner === null;
  const pendingCorner = pending?.corner ?? null;

  return (
    <View style={styles.screen}>
      <TableScene width={width} height={height} tableY={layout.tableY} motif={layout.motif} />
      <RivalFaces state={state} box={layout.rivals} />
      <TableEdge width={width} tableY={layout.tableY} />
      <RivalRacks state={state} box={layout.rivals} showScore={setup.length === 'long'} />

      <View style={[styles.bar, { left: layout.bar.x - 6, top: layout.bar.y, width: layout.bar.width + 12, height: layout.bar.height }]}>
        <RoundButton glyph="back" label="Ana ekrana dön" tint={colors.ink} onPress={onLeave} />
        {setup.length === 'long' && <Label bold>{`${state.round}. el, cezan ${state.seats[0].score}`}</Label>}
      </View>

      {CORNERS.map((index) => (
        <Corner
          key={index}
          index={index}
          box={layout.corners[index]}
          closed={state.corners[index].closedFor !== null}
          inviting={choosingCorner && moves.some((m) => m.tile.id === pending.tile.id && m.corner === index)}
          onPress={() => pending && chooseCorner(pending.tile, index)}
        />
      ))}
      <Stock
        box={layout.stock}
        count={state.stock.length}
        enabled={myTurn && canDraw(state)}
        urge={myTurn && moves.length === 0}
        onPress={() => {
          setPending(null);
          act({ type: 'draw' }, state);
        }}
      />

      <Controls
        box={layout.controls}
        message={messageFor(step, choosingCorner, moves.length)}
        passText={myTurn && canPass(state) ? (state.phase === 'drawn' ? 'Taşı tut' : 'Geç') : null}
        mustKnock={state.knockOwedBy === 0}
        onPass={() => {
          setPending(null);
          act({ type: 'pass' }, state);
        }}
        onKnock={() => {
          buzz('success');
          act({ type: 'knock', seat: 0 }, state);
        }}
      />

      <RackBack box={layout.rack} />
      <Hand
        key={state.round}
        tiles={hand}
        layout={layout}
        playable={playable}
        myTurn={myTurn}
        selectedId={myTurn ? pending?.tile.id ?? null : null}
        onPress={pressTile}
      />
      <RackLips box={layout.rack} />

      {CORNERS.map((index) => (
        <CornerTiles key={index} index={index} step={step} layout={layout} />
      ))}
      {CORNERS.map((index) => state.corners[index].closedFor !== null && <SpoonAcross key={index} box={layout.corners[index]} />)}

      {flights.map((plan) => (
        <Flight key={plan.id} plan={plan} width={FLIGHT_TILE} />
      ))}

      {myTurn && pending !== null && pendingCorner !== null && (
        <SuitPicker
          tile={pending.tile}
          hand={hand}
          onPick={(suit) => commit(pending.tile, pendingCorner, suit)}
          onCancel={() => setPending(null)}
        />
      )}

      {state.phase === 'over' && (
        <RoundResult
          state={state}
          length={setup.length}
          onNext={() => deal(isMatchOver(state, setup.length) ? newMatch(setup) : nextRound(state))}
          onLeave={onLeave}
        />
      )}
    </View>
  );
}

/** The last two tiles on a corner; the one just played flies in from its owner. */
function CornerTiles({ index, step, layout }: { index: CornerIndex; step: TableStep; layout: TableLayout }) {
  const corner = step.state.corners[index];
  const at = cornerTileCenter(layout.corners[index]);
  const start = Math.max(0, corner.tiles.length - 2);
  const played = step.events.find((e) => e.type === 'played');
  return corner.tiles.slice(start).map((tile, i, shown) => {
    const isTop = i === shown.length - 1;
    const justPlayed = played?.type === 'played' && played.tile.id === tile.id;
    return (
      <CornerTile
        key={tile.id}
        tile={tile}
        suit={isTop ? corner.suit : tile.suit ?? corner.suit}
        at={at}
        width={layout.cornerTileWidth}
        tilt={TILTS[tile.id % TILTS.length]}
        origin={justPlayed ? originOf(step, tile, played.seat, layout) : null}
      />
    );
  });
}

function originOf(step: TableStep, tile: Tile, seat: number, layout: TableLayout): { point: Point; scale: number } {
  if (seat !== 0 || !step.previous) {
    return { point: seatCenter(layout, seat, step.state.seats.length), scale: 0.3 };
  }
  const before = sortHand(step.previous.seats[0].hand);
  const slot = rackSlots(layout, before.length)[before.findIndex((c) => c.id === tile.id)];
  return {
    point: { x: slot.x + layout.tileWidth / 2, y: slot.y + (layout.tileWidth * TILE_RATIO) / 2 },
    scale: layout.tileWidth / layout.cornerTileWidth,
  };
}

function messageFor(step: TableStep, choosingCorner: boolean, moveCount: number): string {
  const { state, events } = step;
  const lines = events.map(describe).filter((line): line is string => line !== null);
  const last = lines[lines.length - 1];
  if (state.phase === 'over') return '';
  if (state.knockOwedBy === 0) return 'Tek taşın kaldı, unutma!';
  if (state.turn !== 0) return last ?? 'Sıra komşuda.';
  if (choosingCorner) return 'Hangi köşeye atacaksın?';
  if (state.phase === 'drawn') return 'Çektiğin taş uyuyor. At ya da tut.';
  if (state.phase === 'bonus') return 'Çift yaptın! Bir taş daha atabilirsin.';
  const prompt = moveCount > 0 ? 'Sıra sende.' : canDraw(state) ? 'Uygun taşın yok, ortadan çek.' : 'Atacak taş yok, geç.';
  return last ? `${last} ${prompt}` : prompt;
}

/** Face-down tiles crossing the table when rivals draw or everyone hands one on. */
function useFlights(step: TableStep, layout: TableLayout): FlightPlan[] {
  const [flights, setFlights] = useState<FlightPlan[]>([]);
  const nextId = useRef(0);
  const layoutRef = useRef(layout);
  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  useEffect(() => {
    const table = layoutRef.current;
    const count = step.state.seats.length;
    const plans: FlightPlan[] = [];
    const add = (from: Point, to: Point, order: number) =>
      plans.push({ id: nextId.current++, from, to, delay: 120 + order * 110 });
    for (const event of step.events) {
      if (event.type === 'drew' && event.seat !== 0) {
        event.tiles.forEach((_, i) => add(center(table.stock), seatCenter(table, event.seat, count), i));
      } else if (event.type === 'handedOff') {
        step.state.seats.forEach((_, i) =>
          add(seatCenter(table, i, count), seatCenter(table, nextSeat(step.state, i), count), 0),
        );
      }
    }
    if (plans.length === 0) return;
    setFlights((current) => [...current, ...plans]);
    const ids = new Set(plans.map((p) => p.id));
    const longest = Math.max(...plans.map((p) => p.delay)) + FLIGHT_MS + 80;
    setTimeout(() => setFlights((current) => current.filter((p) => !ids.has(p.id))), longest);
  }, [step]);

  return flights;
}

function useStepFeedback(step: TableStep) {
  const wasMine = useRef(step.state.turn === 0);
  const mine = step.state.turn === 0 && step.state.phase !== 'over';
  const react = useCallback(() => {
    const sound = soundFor(step.events);
    if (sound) playSound(sound);
    if (step.events.some((e) => e.type === 'drew' && e.seat === 0 && e.reason !== 'turn')) buzz('warning');
    else if (mine && !wasMine.current) buzz('tap');
    wasMine.current = mine;
  }, [step, mine]);
  useEffect(react, [react]);
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.felt, overflow: 'hidden' },
  bar: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
