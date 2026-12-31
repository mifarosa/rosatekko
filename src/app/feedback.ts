import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { GameEvent } from '../engine/types';
import { Settings } from './storage';

const sources = {
  play: require('../../assets/sounds/play.wav'),
  draw: require('../../assets/sounds/draw.wav'),
  bell: require('../../assets/sounds/bell.wav'),
  lock: require('../../assets/sounds/lock.wav'),
  wind: require('../../assets/sounds/wind.wav'),
  knock: require('../../assets/sounds/knock.wav'),
  bonus: require('../../assets/sounds/bonus.wav'),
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
const PRIORITY: GameEvent['type'][] = ['roundOver', 'bonus', 'drafted', 'locked', 'rang', 'drew', 'played', 'passed'];

export function soundFor(events: readonly GameEvent[]): SoundName | null {
  const lead = PRIORITY.map((type) => events.find((e) => e.type === type)).find((e) => e !== undefined);
  switch (lead?.type) {
    case 'roundOver':
      return lead.winner === 0 ? 'win' : 'lose';
    case 'bonus':
      return 'bonus';
    case 'drafted':
      return 'wind';
    case 'locked':
      return 'lock';
    case 'rang':
      return 'bell';
    case 'drew':
      return lead.reason === 'turn' ? 'draw' : 'knock';
    case 'played':
      return 'play';
    default:
      return null;
  }
}
