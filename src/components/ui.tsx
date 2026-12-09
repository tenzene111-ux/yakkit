import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { c, font } from '@/theme';
import { Icon } from './Icon';

// Small shared building blocks for the light "paper" screens.
export function Header({ title, back = true, right }: { title: string; back?: boolean; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[u.header, { paddingTop: insets.top + 6 }]}>
      {back ? (
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/me'))} style={u.iconBtn} accessibilityLabel="Back"><Icon name="back" color={c.ink} /></Pressable>
      ) : <View style={{ width: 8 }} />}
      <Text style={u.hTitle} numberOfLines={1}>{title}</Text>
      <View style={{ minWidth: 44, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

export function Card({ children, style, dark }: { children: ReactNode; style?: ViewStyle; dark?: boolean }) {
  return <View style={[u.card, dark && { backgroundColor: c.ink, borderColor: c.ink }, style]}>{children}</View>;
}

export function Row({ icon, label, value, onPress, danger }: { icon: string; label: string; value?: string; onPress?: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [u.row, pressed && { backgroundColor: '#0000000A' }]} accessibilityRole="button">
      <View style={[u.rowIcon, danger && { backgroundColor: '#FFE3DC' }]}><Icon name={icon} size={20} color={danger ? c.coralDeep : c.ink} /></View>
      <Text style={[u.rowL, danger && { color: c.coralDeep }]}>{label}</Text>
      {!!value && <Text style={u.rowV}>{value}</Text>}
      <Icon name="chevron" size={18} color={c.mute} />
    </Pressable>
  );
}

export function Seg<T extends string>({ items, value, onChange, dark }: { items: { key: T; label: string }[]; value: T; onChange: (k: T) => void; dark?: boolean }) {
  return (
    <View style={[u.seg, dark && { backgroundColor: '#FFFFFF1F' }]}>
      {items.map((it) => {
        const on = it.key === value;
        return (
          <Pressable key={it.key} onPress={() => onChange(it.key)} style={[u.segB, on && { backgroundColor: dark ? c.cream : c.ink }]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
            <Text style={[u.segT, { color: on ? (dark ? c.ink : '#fff') : dark ? c.creamMute : c.mute }]}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const H = ({ children, style }: { children: ReactNode; style?: object }) => <Text style={[u.h2, style]}>{children}</Text>;
export const Small = ({ children, style }: { children: ReactNode; style?: object }) => <Text style={[u.small, style]}>{children}</Text>;

export const u = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingBottom: 6, backgroundColor: c.paper },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  hTitle: { flex: 1, fontFamily: font.bold, fontSize: 18, color: c.ink, textAlign: 'center' },
  card: { backgroundColor: c.card, borderRadius: 22, borderWidth: 1, borderColor: c.line, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 4, borderRadius: 14 },
  rowIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: c.paper, alignItems: 'center', justifyContent: 'center' },
  rowL: { flex: 1, fontFamily: font.medium, fontSize: 16, color: c.ink },
  rowV: { fontFamily: font.regular, fontSize: 14, color: c.mute },
  seg: { flexDirection: 'row', backgroundColor: '#1B12100D', borderRadius: 999, padding: 4, gap: 4 },
  segB: { flex: 1, minHeight: 38, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  segT: { fontFamily: font.bold, fontSize: 14 },
  h2: { fontFamily: font.bold, fontSize: 19, color: c.ink, marginTop: 22, marginBottom: 10 },
  small: { fontFamily: font.regular, fontSize: 13, color: c.mute, lineHeight: 18 },
  input: { borderWidth: 1, borderColor: c.line, backgroundColor: c.card, borderRadius: 16, paddingHorizontal: 14, minHeight: 50, fontSize: 16, fontFamily: font.regular, color: c.ink },
  label: { fontFamily: font.medium, color: c.mute, fontSize: 14, marginTop: 14, marginBottom: 6 },
});
