import { StyleSheet, View } from 'react-native';
import { Kind, SUITS, Suit, Tile } from '../engine/types';
import { kindNames, kindRules, SpecialKind, suitNames, symbolNames } from '../strings';
import { Label } from '../ui/Label';
import { Page } from '../ui/Page';
import { colors } from '../ui/theme';
import { TileFace } from '../ui/TileFace';

const specials: { kind: SpecialKind; suit: Suit | null }[] = [
  { kind: 'okey', suit: null },
  { kind: 'spoon', suit: 'nazar' },
  { kind: 'kibitz', suit: 'cay' },
  { kind: 'handoff', suit: 'kahve' },
  { kind: 'teas', suit: null },
];

const sample = (id: number, kind: Kind, suit: Suit | null, value: number | null = null): Tile => ({ id, kind, suit, value });

export function RulesScreen({ onBack }: { onBack: () => void }) {
  return (
    <Page title="Nasıl oynanır?" onBack={onBack}>
      <Section title="Amaç">
        <Label style={styles.text}>Istakandaki taşları ilk bitiren eli kazanır.</Label>
      </Section>
      <Section title="Taşı oku">
        <Label style={styles.text}>Üstte sayı ya da taşın ne yaptığı yazar. Alttaki simge rengini gösterir.</Label>
        <View style={styles.suits}>
          {SUITS.map((suit, i) => (
            <View key={suit} style={styles.suit}>
              <TileFace tile={sample(i, 'number', suit, [1, 5, 9, 13][i])} width={62} />
              <Label bold style={styles.strong}>{suitNames[suit]}</Label>
              <Label style={styles.symbol}>{symbolNames[suit]}</Label>
            </View>
          ))}
        </View>
      </Section>
      <Section title="İki köşe var">
        <Label style={styles.text}>
          Sıran gelince sol ya da sağ köşeye bir taş at. Taşın, köşedekiyle aynı renkte ya da aynı sayıda olmalı. Uygun taşın yoksa ortadan bir taş çek; uyuyorsa hemen atabilirsin.
        </Label>
      </Section>
      <Section title="Çift yap">
        <View style={styles.pair}>
          <TileFace tile={sample(20, 'number', 'cay', 7)} width={62} />
          <TileFace tile={sample(21, 'number', 'nazar', 7)} width={62} />
          <Label style={[styles.text, styles.fill]}>Attığın taşla iki köşede aynı sayı olursa bir taş daha atabilirsin.</Label>
        </View>
      </Section>
      <Section title="Masaya vur">
        <Label style={styles.text}>Tek taşın kalınca, sıradaki komşu oynamadan “Masaya vur”a bas. Unutursan iki taş alırsın.</Label>
      </Section>
      <Section title="Özel taşlar">
        {specials.map(({ kind, suit }, i) => (
          <View key={kind} style={styles.pair}>
            <TileFace tile={sample(30 + i, kind, suit)} width={62} />
            <View style={styles.fill}>
              <Label bold style={styles.strong}>{kindNames[kind]}</Label>
              <Label style={styles.text}>{kindRules[kind]}</Label>
            </View>
          </View>
        ))}
      </Section>
      <Section title="Uzun oyunda ceza">
        <Label style={styles.text}>
          El bitince elde kalan sayılar kendi değeri kadar, renkli özel taşlar 10, Okey ve Çaylar Benden 20 ceza yazar.
        </Label>
      </Section>
    </Page>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Label display accessibilityRole="header" style={styles.heading}>{title}</Label>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  heading: { color: colors.ivory, fontSize: 30, lineHeight: 34 },
  text: { color: colors.ivory, fontSize: 17, lineHeight: 24 },
  suits: { flexDirection: 'row', justifyContent: 'space-between' },
  suit: { alignItems: 'center', gap: 3, flex: 1 },
  strong: { color: colors.ivory, fontSize: 18 },
  symbol: { color: colors.ivory, fontSize: 14, textAlign: 'center' },
  pair: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  fill: { flex: 1 },
});
