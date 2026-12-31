import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { buzz, playSound } from '../app/feedback';
import { Stats } from '../app/storage';
import { APP_NAME } from '../strings';
import { Glyph } from '../ui/Glyph';
import { Label } from '../ui/Label';
import { Landing } from '../ui/Landing';
import { Plate } from '../ui/Plate';
import { colors } from '../ui/theme';

interface Props {
  canResume: boolean;
  stats: Stats;
  onResume: () => void;
  onNew: () => void;
  onRules: () => void;
  onSettings: () => void;
}

/** The menu is the building's intercom: ring a name to go there. */
export function HomeScreen({ canResume, stats, onResume, onNew, onRules, onSettings }: Props) {
  const { width, height } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <Landing width={width} height={height} paintY={height * 0.46} floorY={height - insets.bottom - 72} />
      <View style={[styles.content, { paddingTop: insets.top + height * 0.08, paddingBottom: insets.bottom + 100 }]}>
        <View style={styles.titleBlock}>
          <Plate text={APP_NAME} size={Math.min(84, width * 0.21)} />
          <Label style={styles.tagline}>Misafirleri iki kapıdan uğurla, evi ilk sen boşalt.</Label>
        </View>
        <View style={styles.panel}>
          <View style={styles.speaker}>
            {Array.from({ length: 5 }, (_, i) => <View key={i} style={styles.slit} />)}
          </View>
          {canResume && <Buzzer text="Devam et" onPress={onResume} />}
          <Buzzer text="Yeni oyun" onPress={onNew} />
          <Buzzer text="Nasıl oynanır?" onPress={onRules} />
          <Buzzer text="Ayarlar" onPress={onSettings} />
        </View>
        {stats.played > 0 && (
          <Label bold style={styles.stats}>{`${stats.played} oyunda ${stats.won} galibiyet`}</Label>
        )}
      </View>
    </View>
  );
}

function Buzzer({ text, onPress }: { text: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        buzz('tap');
        playSound('bell');
        onPress();
      }}
      style={styles.row}
    >
      {({ pressed }) => (
        <>
          <View style={styles.name}><Label bold style={styles.nameText}>{text}</Label></View>
          <View style={[styles.button, pressed && styles.buttonDown]}>
            <Glyph name="bell" size={22} color={colors.ink} cut={colors.brass} />
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.wall },
  content: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  titleBlock: { alignItems: 'center', gap: 16 },
  tagline: { fontSize: 18, lineHeight: 25, textAlign: 'center', maxWidth: 290 },
  panel: {
    width: '100%',
    maxWidth: 340,
    padding: 18,
    gap: 12,
    borderRadius: 14,
    backgroundColor: colors.steel,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: colors.steelDark,
  },
  speaker: { alignSelf: 'center', gap: 5, marginBottom: 4 },
  slit: { width: 84, height: 4, borderRadius: 2, backgroundColor: colors.inkSoft },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: {
    flex: 1,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 4,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.steelDark,
  },
  nameText: { fontSize: 19 },
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brass,
    borderWidth: 3,
    borderColor: colors.brassDark,
  },
  buttonDown: { backgroundColor: colors.brassDark, transform: [{ scale: 0.92 }] },
  stats: { color: colors.paper, fontSize: 17 },
});
