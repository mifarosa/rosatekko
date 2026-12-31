import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { buzz } from '../app/feedback';
import { Glyph, GlyphName } from './Glyph';
import { Label } from './Label';
import { colors } from './theme';

export function ActionButton({ text, onPress, quiet = false }: { text: string; onPress: () => void; quiet?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        buzz('tap');
        onPress();
      }}
      style={({ pressed }) => [styles.action, quiet && styles.quiet, pressed && styles.pressed]}
    >
      <Label bold style={[styles.actionText, quiet && styles.quietText]}>{text}</Label>
    </Pressable>
  );
}

export function RoundButton({ glyph, label, tint, onPress }: { glyph: GlyphName; label: string; tint: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && styles.pressed]}
    >
      <Glyph name={glyph} size={24} color={tint} cut="transparent" />
    </Pressable>
  );
}

/** Screen header with a way back. */
export function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <RoundButton glyph="back" label="Geri" tint={colors.ivory} onPress={onBack} />
      <Label display accessibilityRole="header" style={styles.title}>{title}</Label>
    </View>
  );
}

export function Choice<T extends string | number>({ title, options, value, onChange }: {
  title: string;
  options: readonly { value: T; label: string; note?: string }[];
  value: T;
  onChange: (value: T) => void;
}): ReactNode {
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
              <Label bold style={[styles.optionText, on && styles.optionTextOn]}>{option.label}</Label>
            </Pressable>
          );
        })}
      </View>
      {note && <Label style={styles.note}>{note}</Label>}
    </View>
  );
}

const styles = StyleSheet.create({
  action: {
    minHeight: 54,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.red,
    borderBottomWidth: 5,
    borderColor: colors.redDark,
  },
  quiet: { backgroundColor: 'transparent', borderWidth: 2, borderBottomWidth: 2, borderColor: colors.inkSoft },
  actionText: { fontSize: 19, color: colors.ivory },
  quietText: { color: colors.ink },
  pressed: { opacity: 0.75, transform: [{ translateY: 2 }] },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 52 },
  title: { fontSize: 40, lineHeight: 46, flexShrink: 1, color: colors.ivory },
  choice: { gap: 10 },
  choiceTitle: { fontSize: 17, color: colors.ivory },
  options: { flexDirection: 'row', gap: 8 },
  option: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.feltDark,
    borderBottomWidth: 4,
    borderColor: colors.feltDark,
  },
  optionOn: { backgroundColor: colors.ivory, borderColor: colors.ivoryShade },
  optionText: { color: colors.ivory, fontSize: 17 },
  optionTextOn: { color: colors.ink },
  note: { color: colors.ivory, fontSize: 16, lineHeight: 22 },
});
