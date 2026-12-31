import { StyleSheet, View, ViewStyle } from 'react-native';
import { Label } from './Label';
import { colors } from './theme';

/** Enamel street-number plate: white on blue with an inner line. */
export function Plate({ text, size, style, tone = 'blue' }: { text: string; size: number; style?: ViewStyle; tone?: 'blue' | 'red' }) {
  return (
    <View style={[styles.outer, { backgroundColor: tone === 'blue' ? colors.plate : colors.danger, borderRadius: size * 0.22 }, style]}>
      <View style={[styles.inner, { borderRadius: size * 0.16, paddingHorizontal: size * 0.45, borderWidth: Math.max(1, size * 0.05) }]}>
        <Label display allowFontScaling={false} numberOfLines={1} style={{ color: colors.plateText, fontSize: size, lineHeight: size * 1.2 }}>
          {text}
        </Label>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { padding: 3, alignSelf: 'center' },
  inner: { borderColor: colors.plateText },
});
