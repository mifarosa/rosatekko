import { StyleSheet, Text, TextProps } from 'react-native';
import { colors, fonts } from './theme';

/** Text with the game's fonts. Growth is capped so large system text cannot break the table. */
export function Label({ display, bold, style, ...rest }: TextProps & { display?: boolean; bold?: boolean }) {
  return (
    <Text
      maxFontSizeMultiplier={1.25}
      {...rest}
      style={[styles.base, bold && styles.bold, display && styles.display, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: { fontFamily: fonts.body, color: colors.ink, fontSize: 16, includeFontPadding: false },
  bold: { fontFamily: fonts.bold },
  display: { fontFamily: fonts.display },
});
