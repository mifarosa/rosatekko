import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { GameEvent } from '../engine/types';
import { Settings } from './storage';

const sources = {
  clack: require('../../assets/sounds/clack.wav'),
  draw: require('../../assets/sounds/draw.wav'),
  rattle: require('../../assets/sounds/rattle.wav'),
  knock: require('../../assets/sounds/knock.wav'),
  spoon: require('../../assets/sounds/spoon.wav'),
  slide: require('../../assets/sounds/slide.wav'),
  pair: require('../../assets/sounds/pair.wav'),
  win: require('../../assets/sounds/win.wav'),
  lose: require('../../assets/sounds/lose.wav'),
};
export type SoundName = keyof typeof sources;

const players = new Map<SoundName, AudioPlayer>();
let settings: Settings | null = null;

export function configureFeedback(next: Settings): void {
  if (settings === null) {
    // Effects respect the silent switch and never stop the player's own music.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch((error) =>
      console.warn('Could not set the audio mode', error),
    );
  }
  settings = next;
}

export function playSound(name: SoundName): void {
  if (!settings?.sound) return;
  let player = players.get(name);
  if (!player) {
    player = createAudioPlayer(sources[name]);
    players.set(name, player);
  }
  player.seekTo(0).catch(() => undefined);
  player.play();
}

type Buzz = 'tap' | 'success' | 'warning';

export function buzz(kind: Buzz): void {
  if (!settings?.haptics || Platform.OS === 'web') return;
  const run =
    kind === 'tap'
      ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      : Haptics.notificationAsync(
          kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning,
        );
  run.catch(() => undefined);
}

/** One sound per step: the most telling event wins, so effects never pile up. */
const PRIORITY: GameEvent['type'][] = ['roundOver', 'bonus', 'handedOff', 'closed', 'knocked', 'drew', 'played', 'passed'];

export function soundFor(events: readonly GameEvent[]): SoundName | null {
  const lead = PRIORITY.map((type) => events.find((e) => e.type === type)).find((e) => e !== undefined);
  switch (lead?.type) {
    case 'roundOver':
      return lead.winner === 0 ? 'win' : 'lose';
    case 'bonus':
      return 'pair';
    case 'handedOff':
      return 'slide';
    case 'closed':
      return 'spoon';
    case 'knocked':
      return 'knock';
    case 'drew':
      return lead.reason === 'turn' ? 'draw' : 'rattle';
    case 'played':
      return 'clack';
    default:
      return null;
  }
}
