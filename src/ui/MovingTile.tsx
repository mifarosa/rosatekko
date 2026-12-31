import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { Suit, Tile } from '../engine/types';
import { Point } from './layout';
import { TILE_RATIO, TileBack, TileFace } from './TileFace';

const FLY = { duration: 320, easing: Easing.out(Easing.cubic) };

/** The tile on a corner. When it was just played it flies in from `origin`. */
export function CornerTile({ tile, suit, at, width, tilt, origin }: {
  tile: Tile;
  suit: Suit;
  at: Point;
  width: number;
  tilt: number;
  origin: { point: Point; scale: number } | null;
}) {
  const progress = useSharedValue(origin ? 0 : 1);
  useEffect(() => {
    progress.value = withTiming(1, FLY);
  }, [progress]);
  const dx = origin ? origin.point.x - at.x : 0;
  const dy = origin ? origin.point.y - at.y : 0;
  const startScale = origin?.scale ?? 1;
  const style = useAnimatedStyle(() => {
    const left = 1 - progress.value;
    return {
      transform: [
        { translateX: dx * left },
        { translateY: dy * left },
        { scale: startScale + (1 - startScale) * progress.value },
        { rotate: `${tilt * progress.value}deg` },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.free, { left: at.x - width / 2, top: at.y - (width * TILE_RATIO) / 2 }, style]}
    >
      <TileFace tile={tile} width={width} chosenSuit={suit} />
    </Animated.View>
  );
}

export interface FlightPlan {
  readonly id: number;
  readonly from: Point;
  readonly to: Point;
  readonly delay: number;
}

export const FLIGHT_MS = 380;

/** A face-down tile travelling between two places on the table. */
export function Flight({ plan, width }: { plan: FlightPlan; width: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(plan.delay, withTiming(1, { duration: FLIGHT_MS, easing: Easing.inOut(Easing.cubic) }));
  }, [plan.delay, progress]);
  const style = useAnimatedStyle(() => ({
    opacity: progress.value === 0 || progress.value === 1 ? 0 : 1,
    transform: [
      { translateX: plan.from.x + (plan.to.x - plan.from.x) * progress.value - width / 2 },
      { translateY: plan.from.y + (plan.to.y - plan.from.y) * progress.value - (width * TILE_RATIO) / 2 },
      { rotate: `${progress.value * 14 - 7}deg` },
    ],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.free, styles.origin, style]}>
      <TileBack width={width} />
    </Animated.View>
  );
}

/** Glides to `target` whenever the rack is rearranged; new tiles start at `entry`. */
export function useGlide(target: Point, entry: Point, delay: number) {
  const x = useSharedValue(entry.x);
  const y = useSharedValue(entry.y);
  useEffect(() => {
    const spring = { damping: 22, stiffness: 210, mass: 0.8 };
    x.value = withDelay(delay, withSpring(target.x, spring));
    y.value = withDelay(delay, withSpring(target.y, spring));
    // The delay only staggers the first deal, so it is not a trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.x, target.y, x, y]);
  return useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));
}

const styles = StyleSheet.create({
  free: { position: 'absolute' },
  origin: { left: 0, top: 0 },
});
