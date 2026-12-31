import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { buzz, playSound } from '../app/feedback';
import { Stats } from '../app/storage';
import { Suit } from '../engine/types';
import { Glyph, GlyphName } from '../ui/Glyph';
import { Label } from '../ui/Label';
import { RackBack, RackLips, RACK_LIP } from '../ui/Rack';
import { TableEdge, TableScene } from '../ui/TableScene';
import { colors, suitColors } from '../ui/theme';
import { TILE_RATIO, TileBody } from '../ui/TileFace';

interface Props {
  canResume: boolean;
  stats: Stats;
  onResume: () => void;
  onNew: () => void;
  onRules: () => void;
  onSettings: () => void;
}

type TitleTile = { letter: string; suit: Suit } | { glyph: GlyphName };

const TITLE: readonly (readonly TitleTile[])[] = [
  [{ letter: 'Ç', suit: 'cay' }, { letter: 'A', suit: 'kahve' }, { letter: 'T', suit: 'nazar' }, { glyph: 'okey' }],
  [{ letter: 'K', suit: 'nazar' }, { letter: 'A', suit: 'simit' }, { letter: 'P', suit: 'cay' }, { letter: 'I', suit: 'kahve' }],
];
const GAP = 6;
const PADDING = 16;

/** The name of the game is a finished rack; the menu is a run of long tiles. */
export function HomeScreen({ canResume, stats, onResume, onNew, onRules, onSettings }: Props) {
  const { width, height } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const tile = Math.min((Math.min(width, 420) - 40 - PADDING * 2 - GAP * 3) / 4, height * 0.095);
  const shelf = tile * TILE_RATIO + RACK_LIP + 10;
  const rack = { x: 0, y: 0, width: tile * 4 + GAP * 3 + PADDING * 2, height: shelf * 2 };
  const tableY = insets.top + height * 0.05 + shelf * 1.55;

  return (
    <View style={styles.screen}>
      <TableScene width={width} height={height} tableY={tableY} />
      <TableEdge width={width} tableY={tableY} />
      <View style={[styles.content, { paddingTop: insets.top + height * 0.05, paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.titleBlock}>
          <View accessible accessibilityRole="header" accessibilityLabel="Çat Kapı" style={{ width: rack.width, height: rack.height }}>
            <RackBack box={rack} />
            {TITLE.map((row, r) => (
              <View key={r} style={[styles.shelf, { top: shelf * (r + 1) - RACK_LIP - tile * TILE_RATIO + 4 }]}>
                {row.map((entry, i) => (
                  <TileBody key={i} width={tile}>
                    {'glyph' in entry ? (
                      <Glyph name={entry.glyph} size={tile * 0.7} color={colors.ink} cut={colors.ivory} />
                    ) : (
                      <Label display allowFontScaling={false} style={{ color: suitColors[entry.suit], fontSize: tile * 1.02, lineHeight: tile * 1.2 }}>
                        {entry.letter}
                      </Label>
                    )}
                  </TileBody>
                ))}
              </View>
            ))}
            <RackLips box={rack} />
          </View>
          <Label bold style={styles.tagline}>Komşular çat kapı geldi, masa kuruldu.</Label>
        </View>

        <View style={styles.menu}>
          {canResume && <MenuTile text="Devam et" color={suitColors.nazar} onPress={onResume} />}
          <MenuTile text="Yeni oyun" color={suitColors.cay} onPress={onNew} />
          <MenuTile text="Nasıl oynanır?" color={suitColors.kahve} onPress={onRules} />
          <MenuTile text="Ayarlar" color={suitColors.kahve} onPress={onSettings} />
        </View>
        <Label style={styles.stats}>{stats.played > 0 ? `${stats.played} oyunda ${stats.won} galibiyet` : ' '}</Label>
      </View>
    </View>
  );
}

function MenuTile({ text, color, onPress }: { text: string; color: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        buzz('tap');
        playSound('clack');
        onPress();
      }}
      style={({ pressed }) => [styles.item, pressed && styles.itemDown]}
    >
      <Label display style={[styles.itemText, { color }]}>{text}</Label>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.felt },
  content: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, gap: 16 },
  titleBlock: { alignItems: 'center', gap: 18 },
  shelf: { position: 'absolute', left: PADDING, flexDirection: 'row', gap: GAP },
  tagline: { color: colors.ivory, fontSize: 19, lineHeight: 25, textAlign: 'center' },
  menu: { width: '100%', maxWidth: 340, gap: 12 },
  item: {
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.ivory,
    borderBottomWidth: 5,
    borderColor: colors.ivoryShade,
  },
  itemDown: { transform: [{ translateY: 3 }], borderBottomWidth: 2 },
  itemText: { fontSize: 30, lineHeight: 36 },
  stats: { color: colors.ivory, fontSize: 16 },
});
