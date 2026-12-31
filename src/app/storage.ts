import AsyncStorage from '@react-native-async-storage/async-storage';
import { Difficulty } from '../engine/bot';
import { MatchLength } from '../engine/match';
import { GameState } from '../engine/types';

export interface Setup {
  readonly rivals: 1 | 2 | 3;
  readonly difficulty: Difficulty;
  readonly length: MatchLength;
}

export interface SavedGame {
  readonly setup: Setup;
  readonly state: GameState;
}

export interface Settings {
  readonly sound: boolean;
  readonly haptics: boolean;
  /** Ring the bell for the player, for anyone who cannot react in time. */
  readonly autoBell: boolean;
}

export interface Stats {
  readonly played: number;
  readonly won: number;
}

export interface Stored {
  readonly settings: Settings;
  readonly setup: Setup;
  readonly stats: Stats;
  readonly game: SavedGame | null;
}

export const defaults: Stored = {
  settings: { sound: true, haptics: true, autoBell: false },
  setup: { rivals: 2, difficulty: 'medium', length: 'single' },
  stats: { played: 0, won: 0 },
  game: null,
};

/** Bump when a stored shape changes; older data is then ignored instead of misread. */
const PREFIX = 'catkapi/v1/';
const KEYS = Object.keys(defaults) as (keyof Stored)[];

export async function loadAll(): Promise<Stored> {
  const entries = await Promise.all(KEYS.map(async (key) => [key, await read(key)] as const));
  return { ...defaults, ...Object.fromEntries(entries.filter(([, value]) => value !== null)) };
}

async function read(key: keyof Stored): Promise<unknown> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    return raw === null ? null : JSON.parse(raw);
  } catch (error) {
    console.warn(`Could not read ${key}; using the default`, error);
    return null;
  }
}

export function save<K extends keyof Stored>(key: K, value: Stored[K]): void {
  AsyncStorage.setItem(PREFIX + key, JSON.stringify(value)).catch((error) =>
    console.warn(`Could not save ${key}`, error),
  );
}
