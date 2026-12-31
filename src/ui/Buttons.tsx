import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { buzz } from '../app/feedback';
import { Glyph, GlyphName } from './Glyph';
import { Label } from './Label';
import { colors } from './theme';

/** Primary action: a brass door plate. */
export function BrassButton({ text, onPress, quiet = false }: { text: string; onPress: () => void; quiet?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        buzz('tap');
        onPress();
      }}
      style={({ pressed }) => [styles.brass, quiet && styles.quiet, pressed && styles.pressed]}
    >
      <Label bold style={styles.brassText}>{text}</Label>
    </Pressable>
  );
}

export function RoundButton({ glyph, label, onPress }: { glyph: GlyphName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && styles.pressed]}
    >
      <Glyph name={glyph} size={22} color={colors.ink} cut={colors.wall} />
    </Pressable>
  );
}

/** Screen header with a way back. */
export function Header({ title, onBack, children }: { title: string; onBack: () => void; children?: ReactNode }) {
  return (
    <View style={styles.header}>
      <RoundButton glyph="back" label="Geri" onPress={onBack} />
      <Label display accessibilityRole="header" style={styles.title}>{title}</Label>
      {children}
    </View>
  );
}

export function Choice<T extends string | number>({ title, options, value, onChange }: {
  title: string;
  options: readonly { value: T; label: string; note?: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const note = options.find((o) => o.value === value)?.note;
  return (
    <View style={styles.choice} accessibilityRole="radiogroup" accessibilityLabel={title}>
      <Label bold style={styles.choiceTitle}>{title}</Label>
      <View style={styles.options}>
        {options.map((option) => {
          const on = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => {
                buzz('tap');
                onChange(option.value);
              }}
              style={[styles.option, on && styles.optionOn]}
            >
              <Label bold style={on ? styles.optionTextOn : undefined}>{option.label}</Label>
            </Pressable>
          );
        })}
      </View>
      {note && <Label style={styles.note}>{note}</Label>}
    </View>
  );
}

const styles = StyleSheet.create({
  brass: {
    minHeight: 54,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brass,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: colors.brassDark,
  },
  quiet: { backgroundColor: colors.paper, borderColor: colors.steelDark },
  brassText: { fontSize: 19 },
  pressed: { opacity: 0.75, transform: [{ translateY: 2 }] },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 52 },
  title: { fontSize: 40, lineHeight: 46, flexShrink: 1 },
  choice: { gap: 8 },
  choiceTitle: { fontSize: 17 },
  options: { flexDirection: 'row', gap: 8 },
  option: {
    flex: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.paintEdge,
    backgroundColor: colors.paper,
  },
  optionOn: { backgroundColor: colors.plate, borderColor: colors.plate },
  optionTextOn: { color: colors.plateText },
  note: { fontSize: 15, color: colors.inkSoft },
});
