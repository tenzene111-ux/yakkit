import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { c, font } from '@/theme';

export function Button({ label, onPress, kind = 'primary', style, disabled }: { label: string; onPress: () => void; kind?: 'primary' | 'soft' | 'dark' | 'ghost'; style?: ViewStyle; disabled?: boolean }) {
  const bg = { primary: c.coral, soft: '#FFE9E1', dark: c.ink, ghost: '#FFFFFF26' }[kind];
  const fg = { primary: '#fff', soft: c.coralDeep, dark: '#fff', ghost: '#fff' }[kind];
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={({ pressed }) => [s.b, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      <Text style={[s.t, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  b: { minHeight: 46, paddingHorizontal: 20, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  t: { fontFamily: font.bold, fontSize: 16 },
});
