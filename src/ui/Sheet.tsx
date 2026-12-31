import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from './theme';

/** Bottom sheet over the table. Tapping outside cancels when `onCancel` is given. */
export function Sheet({ onCancel, delay = 0, children }: { onCancel?: () => void; delay?: number; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Animated.View entering={FadeIn.duration(180).delay(delay)} style={styles.shade}>
        <Pressable style={StyleSheet.absoluteFill} disabled={!onCancel} onPress={onCancel} accessibilityLabel={onCancel ? 'Vazgeç' : undefined} />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.duration(260).delay(delay)}
        style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(37,27,51,0.55)' },
  sheet: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: 22,
    gap: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: colors.wall,
    borderTopWidth: 6,
    borderColor: colors.paintEdge,
  },
});
