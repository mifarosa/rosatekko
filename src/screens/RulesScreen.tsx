import { StyleSheet, View } from 'react-native';
import { Card, Kind, SUITS, Suit } from '../engine/types';
import { kindNames, kindRules, suitNames } from '../strings';
import { CardFace } from '../ui/CardFace';
import { Glyph } from '../ui/Glyph';
import { Label } from '../ui/Label';
import { Page } from '../ui/Page';
import { colors, suitColors } from '../ui/theme';

const specials: { kind: Exclude<Kind, 'number'>; suit: Suit | null }[] = [
  { kind: 'lock', suit: 'cay' },
  { kind: 'cousins', suit: 'terlik' },
  { kind: 'draft', suit: 'kolonya' },
  { kind: 'janitor', suit: null },
  { kind: 'goldday', suit: null },
];

const sample = (id: number, kind: Kind, suit: Suit | null, value: number | null = null): Card => ({ id, kind, suit, value });

export function RulesScreen({ onBack }: { onBack: () => void }) {
  return (
    <Page title="Nasıl oynanır?" onBack={onBack}>
      <Section title="Amaç">
        <Label style={styles.text}>Elindeki kartlar eve habersiz gelen misafirler. Hepsini ilk uğurlayan kazanır.</Label>
      </Section>
      <Section title="İki kapı var">
        <Label style={styles.text}>
          Sıran gelince ön kapıya ya da arka kapıya bir kart oyna. Kartın, o kapıdaki kartla aynı takımdan ya da aynı sayıdan olmalı.
        </Label>
        <View style={styles.suits}>
          {SUITS.map((suit) => (
            <View key={suit} style={styles.suit}>
              <Glyph name={suit} size={34} color={suitColors[suit]} cut={colors.wall} />
              <Label bold>{suitNames[suit]}</Label>
            </View>
          ))}
        </View>
        <Label style={styles.text}>Uygun kartın yoksa merdivenden bir misafir al. Uyuyorsa hemen oynayabilirsin.</Label>
      </Section>
      <Section title="Çifte kapı">
        <View style={styles.pair}>
          <CardFace card={sample(1, 'number', 'cay', 6)} width={64} />
          <CardFace card={sample(2, 'number', 'semsiye', 6)} width={64} />
          <Label style={[styles.text, styles.fill]}>Oynadığın kartla iki kapıda aynı sayı olursa bir kart daha oynayabilirsin.</Label>
        </View>
      </Section>
      <Section title="Zili çal">
        <Label style={styles.text}>
          Tek kartın kalınca, sıradaki komşu oynamadan zile bas. Unutursan iki misafir daha gelir.
        </Label>
      </Section>
      <Section title="Özel kartlar">
        {specials.map(({ kind, suit }, i) => (
          <View key={kind} style={styles.pair}>
            <CardFace card={sample(10 + i, kind, suit)} width={64} />
            <View style={styles.fill}>
              <Label bold style={styles.name}>{kindNames[kind]}</Label>
              <Label style={styles.text}>{kindRules[kind]}</Label>
            </View>
          </View>
        ))}
      </Section>
      <Section title="Uzun oyunda ceza">
        <Label style={styles.text}>
          El bitince elde kalan sayılar kendi değeri kadar, takımlı özel kartlar 10, Kapıcı ve Altın Günü 20 ceza yazar.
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
  heading: { fontSize: 28, lineHeight: 32 },
  text: { fontSize: 17, lineHeight: 24 },
  suits: { flexDirection: 'row', justifyContent: 'space-between' },
  suit: { alignItems: 'center', gap: 4 },
  pair: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  fill: { flex: 1 },
  name: { fontSize: 18 },
});
