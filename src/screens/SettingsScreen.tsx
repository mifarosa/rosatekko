import { StyleSheet, Switch, View } from 'react-native';
import { Settings } from '../app/storage';
import { Label } from '../ui/Label';
import { Page } from '../ui/Page';
import { colors } from '../ui/theme';

const rows: { key: keyof Settings; title: string; note: string }[] = [
  { key: 'sound', title: 'Sesler', note: 'Kart, kapı ve zil sesleri.' },
  { key: 'haptics', title: 'Titreşim', note: 'Sıra sana gelince ve kart oynayınca telefon titrer.' },
  { key: 'autoBell', title: 'Zili benim yerime çal', note: 'Tek kartın kalınca zil kendiliğinden çalar.' },
];

export function SettingsScreen({ settings, onChange, onBack }: { settings: Settings; onChange: (next: Settings) => void; onBack: () => void }) {
  return (
    <Page title="Ayarlar" onBack={onBack}>
      {rows.map(({ key, title, note }) => (
        <View key={key} style={styles.row}>
          <View style={styles.text}>
            <Label bold style={styles.title}>{title}</Label>
            <Label style={styles.note}>{note}</Label>
          </View>
          <Switch
            accessibilityLabel={title}
            value={settings[key]}
            onValueChange={(value) => onChange({ ...settings, [key]: value })}
            trackColor={{ true: colors.plate, false: colors.steelDark }}
            thumbColor={colors.paper}
          />
        </View>
      ))}
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 56 },
  text: { flex: 1, gap: 2 },
  title: { fontSize: 19 },
  note: { color: colors.inkSoft },
});
