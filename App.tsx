// Deep imports keep the unused weights out of the bundle.
import { SofiaSansExtraCondensed_900Black } from '@expo-google-fonts/sofia-sans-extra-condensed/900Black';
import { SofiaSans_500Medium } from '@expo-google-fonts/sofia-sans/500Medium';
import { SofiaSans_800ExtraBold } from '@expo-google-fonts/sofia-sans/800ExtraBold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { configureFeedback } from './src/app/feedback';
import { loadAll, save, SavedGame, Setup, Settings, Stored } from './src/app/storage';
import { newMatch } from './src/app/useTable';
import { GameState } from './src/engine/types';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { RulesScreen } from './src/screens/RulesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SetupScreen } from './src/screens/SetupScreen';

type Screen = 'home' | 'setup' | 'rules' | 'settings' | 'game';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function App() {
  const [fontsReady, fontError] = useFonts({
    SofiaSans_500Medium,
    SofiaSans_800ExtraBold,
    SofiaSansExtraCondensed_900Black,
  });
  const [stored, setStored] = useState<Stored | null>(null);

  useEffect(() => {
    loadAll().then((loaded) => {
      configureFeedback(loaded.settings);
      setStored(loaded);
    });
  }, []);

  const ready = stored !== null && (fontsReady || fontError !== null);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <Table initial={stored} />
    </SafeAreaProvider>
  );
}

/** Every screen of the app and what they share. */
function Table({ initial }: { initial: Stored }) {
  const [screen, setScreen] = useState<Screen>('home');
  const [settings, setSettings] = useState(initial.settings);
  const [setup, setSetup] = useState(initial.setup);
  const [stats, setStats] = useState(initial.stats);
  /** The unfinished game the menu can resume. */
  const [game, setGame] = useState<SavedGame | null>(initial.game);
  /** What the open table started from. */
  const [table, setTable] = useState<SavedGame | null>(null);

  const goHome = useCallback(() => setScreen('home'), []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'home') return false;
      goHome();
      return true;
    });
    return () => subscription.remove();
  }, [screen, goHome]);

  const changeSettings = (next: Settings) => {
    setSettings(next);
    configureFeedback(next);
    save('settings', next);
  };

  const changeSetup = (next: Setup) => {
    setSetup(next);
    save('setup', next);
  };

  const tableSetup = table?.setup ?? setup;
  const saveGame = useCallback(
    (state: GameState | null) => {
      const next = state && { setup: tableSetup, state };
      save('game', next);
      setGame(next);
    },
    [tableSetup],
  );

  const recordMatch = useCallback((won: boolean) => {
    setStats((current) => {
      const next = { played: current.played + 1, won: current.won + (won ? 1 : 0) };
      save('stats', next);
      return next;
    });
  }, []);

  const openTable = (entry: SavedGame) => {
    setTable(entry);
    setGame(entry);
    setScreen('game');
  };

  return (
    <>
      {/* Home and the table open on the pale wall, the other pages on dark baize. */}
      <StatusBar style={screen === 'home' || screen === 'game' ? 'dark' : 'light'} />
      {renderScreen()}
    </>
  );

  function renderScreen() {
    switch (screen) {
      case 'setup':
        return (
          <SetupScreen setup={setup} onChange={changeSetup} onBack={goHome} onStart={() => openTable({ setup, state: newMatch(setup) })} />
        );
      case 'rules':
        return <RulesScreen onBack={goHome} />;
      case 'settings':
        return <SettingsScreen settings={settings} onChange={changeSettings} onBack={goHome} />;
      case 'game':
        return table && (
          <GameScreen saved={table} settings={settings} onSave={saveGame} onMatchEnd={recordMatch} onLeave={goHome} />
        );
      case 'home':
        return (
          <HomeScreen
            canResume={game !== null}
            stats={stats}
            onResume={() => game && openTable(game)}
            onNew={() => setScreen('setup')}
            onRules={() => setScreen('rules')}
            onSettings={() => setScreen('settings')}
          />
        );
    }
  }
}
