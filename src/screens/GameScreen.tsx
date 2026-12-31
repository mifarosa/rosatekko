import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { buzz, playSound, soundFor } from '../app/feedback';
import { SavedGame, Settings } from '../app/storage';
import { nextRound, newMatch, TableStep, useTable } from '../app/useTable';
import { isSuitless } from '../engine/deck';
import { canDraw, canPass, legalMoves, nextSeat } from '../engine/game';
import { isMatchOver, matchWinner } from '../engine/match';
import { Card, DoorIndex, GameState, Suit } from '../engine/types';
import { describe } from '../strings';
import { RoundButton } from '../ui/Buttons';
import { Controls } from '../ui/Controls';
import { DoorView, Padlock } from '../ui/DoorView';
import { Hand, sortHand } from '../ui/Hand';
import { Label } from '../ui/Label';
import { Landing } from '../ui/Landing';
import { center, doorCardCenter, handSlots, Point, seatCenter, TableLayout, tableLayout } from '../ui/layout';
import { DoorCard, Flight, FLIGHT_MS, FlightPlan } from '../ui/MovingCard';
import { Rivals } from '../ui/Rivals';
import { RoundResult } from '../ui/RoundResult';
import { SuitPicker } from '../ui/SuitPicker';
import { colors } from '../ui/theme';

interface Props {
  saved: SavedGame;
  settings: Settings;
  onSave: (state: GameState | null) => void;
  onMatchEnd: (won: boolean) => void;
  onLeave: () => void;
}

/** A card waiting for the player to choose a door, a suit, or both. */
interface Pending {
  readonly card: Card;
  readonly door: DoorIndex | null;
}

const DOORS: readonly DoorIndex[] = [0, 1];
const CARD_TILTS = [-3, 2.5, -1.5, 3.5, 1];
const FLIGHT_CARD = 40;

export function GameScreen({ saved, settings, onSave, onMatchEnd, onLeave }: Props) {
  const { setup } = saved;
  const { width, height } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const layout = useMemo(() => tableLayout(width, height, insets), [width, height, insets]);

  const { step, act, deal } = useTable(saved.state, setup, settings.autoBell);
  const { state } = step;
  const [pending, setPending] = useState<Pending | null>(null);
  const flights = useFlights(step, layout);
  useStepFeedback(step);

  const myTurn = state.turn === 0 && state.phase !== 'over';
  const moves = useMemo(() => (myTurn ? legalMoves(state) : []), [state, myTurn]);
  const playable = useMemo(() => new Set(moves.map((m) => m.card.id)), [moves]);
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

  const commit = (card: Card, door: DoorIndex, suit?: Suit) => {
    buzz('tap');
    setPending(null);
    act({ type: 'play', cardId: card.id, door, suit }, state);
  };

  const chooseDoor = (card: Card, door: DoorIndex) => {
    if (isSuitless(card)) setPending({ card, door });
    else commit(card, door);
  };

  const pressCard = (card: Card) => {
    if (pending?.card.id === card.id) return setPending(null);
    const options = moves.filter((m) => m.card.id === card.id);
    if (options.length === 1) chooseDoor(card, options[0].door);
    else if (options.length > 1) setPending({ card, door: null });
  };

  const choosingDoor = myTurn && pending !== null && pending.door === null;
  const pendingDoor = pending?.door ?? null;

  return (
    <View style={styles.screen}>
      <Landing width={width} height={height} floorY={layout.floorY} paintY={layout.doors[0].y + layout.doors[0].height * 0.34} />

      <View style={[styles.bar, { left: layout.bar.x - 8, top: layout.bar.y, width: layout.bar.width + 16, height: layout.bar.height }]}>
        <RoundButton glyph="back" label="Ana ekrana dön" onPress={onLeave} />
        {setup.length === 'long' && <Label bold>{`${state.round}. el, cezan ${state.seats[0].score}`}</Label>}
      </View>

      <Rivals state={state} box={layout.rivals} showScore={setup.length === 'long'} />

      {DOORS.map((index) => (
        <DoorView
          key={index}
          index={index}
          box={layout.doors[index]}
          locked={state.doors[index].lockedFor !== null}
          inviting={choosingDoor && moves.some((m) => m.card.id === pending.card.id && m.door === index)}
          onPress={() => pending && chooseDoor(pending.card, index)}
        />
      ))}

      <Controls
        layout={layout}
        message={messageFor(step, choosingDoor, moves.length)}
        deckCount={state.stairs.length}
        canDraw={myTurn && canDraw(state)}
        urgeDraw={myTurn && moves.length === 0}
        passText={myTurn && canPass(state) ? (state.phase === 'drawn' ? 'Kartı tut' : 'Geç') : null}
        bell={state.bellOwedBy === 0}
        onDraw={() => {
          setPending(null);
          act({ type: 'draw' }, state);
        }}
        onPass={() => {
          setPending(null);
          act({ type: 'pass' }, state);
        }}
        onBell={() => {
          buzz('success');
          act({ type: 'ring', seat: 0 }, state);
        }}
      />

      <Hand
        key={state.round}
        cards={hand}
        layout={layout}
        playable={playable}
        myTurn={myTurn}
        selectedId={myTurn ? pending?.card.id ?? null : null}
        onPress={pressCard}
      />

      {DOORS.map((index) => (
        <DoorCards key={index} index={index} step={step} layout={layout} />
      ))}
      {DOORS.map((index) => state.doors[index].lockedFor !== null && <Padlock key={index} box={layout.doors[index]} />)}

      {flights.map((plan) => (
        <Flight key={plan.id} plan={plan} width={FLIGHT_CARD} />
      ))}

      {myTurn && pending !== null && pendingDoor !== null && (
        <SuitPicker
          card={pending.card}
          hand={hand}
          onPick={(suit) => commit(pending.card, pendingDoor, suit)}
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

/** The last two cards on a door; the one just played flies in from its owner. */
function DoorCards({ index, step, layout }: { index: DoorIndex; step: TableStep; layout: TableLayout }) {
  const door = step.state.doors[index];
  const at = doorCardCenter(layout.doors[index]);
  const start = Math.max(0, door.cards.length - 2);
  const played = step.events.find((e) => e.type === 'played');
  return door.cards.slice(start).map((card, i, shown) => {
    const isTop = i === shown.length - 1;
    const justPlayed = played?.type === 'played' && played.card.id === card.id;
    return (
      <DoorCard
        key={card.id}
        card={card}
        suit={isTop ? door.suit : card.suit ?? door.suit}
        at={at}
        width={layout.doorCardWidth}
        tilt={CARD_TILTS[card.id % CARD_TILTS.length]}
        origin={justPlayed ? originOf(step, card, played.seat, layout) : null}
      />
    );
  });
}

function originOf(step: TableStep, card: Card, seat: number, layout: TableLayout): { point: Point; scale: number } {
  if (seat !== 0 || !step.previous) {
    return { point: seatCenter(layout, seat, step.state.seats.length), scale: 0.3 };
  }
  const before = sortHand(step.previous.seats[0].hand);
  const slot = handSlots(layout, before.length)[before.findIndex((c) => c.id === card.id)];
  return {
    point: { x: slot.x + layout.cardWidth / 2, y: slot.y + layout.cardWidth * 0.72 },
    scale: layout.cardWidth / layout.doorCardWidth,
  };
}

function messageFor(step: TableStep, choosingDoor: boolean, moveCount: number): string {
  const { state, events } = step;
  const lines = events.map(describe).filter((line): line is string => line !== null);
  const last = lines[lines.length - 1];
  if (state.phase === 'over') return '';
  if (state.bellOwedBy === 0) return 'Tek kartın kaldı, zile bas!';
  if (state.turn !== 0) return last ?? 'Komşu düşünüyor.';
  if (choosingDoor) return 'Hangi kapıdan uğurlayacaksın?';
  if (state.phase === 'drawn') return 'Gelen kart uyuyor. Oyna ya da tut.';
  if (state.phase === 'bonus') return 'Çifte kapı! Bir kart daha oynayabilirsin.';
  const prompt = moveCount > 0 ? 'Sıra sende.' : canDraw(state) ? 'Uygun kartın yok, misafir al.' : 'Oynayacak kart yok, geç.';
  return last ? `${last} ${prompt}` : prompt;
}

/** Face-down cards crossing the table when rivals draw or a draft blows through. */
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
        event.cards.forEach((_, i) => add(center(table.deck), seatCenter(table, event.seat, count), i));
      } else if (event.type === 'drafted') {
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
  screen: { flex: 1, backgroundColor: colors.wall, overflow: 'hidden' },
  bar: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
