import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from './Buttons';
import { colors } from './theme';

/** Plain scrolling page used by everything except the table and the menu. */
export function Page({ title, onBack, footer, children }: { title: string; onBack: () => void; footer?: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 6 }]}>
      <View style={styles.column}><Header title={title} onBack={onBack} /></View>
      <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 28 }]}>
        {children}
      </ScrollView>
      {footer && <View style={[styles.column, styles.footer, { paddingBottom: insets.bottom + 16 }]}>{footer}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.felt },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 12 },
  scroll: { flex: 1 },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 10, gap: 26 },
  footer: { paddingHorizontal: 22, paddingTop: 12 },
});
