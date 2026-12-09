import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { Gift } from '@/data/seed';
import { c, font, nativeDriver } from '@/theme';
import { GiftArt, Icon } from './Icon';

// Small "feel" helpers: haptics, floating hearts, join banners and gift combo banners.
export const tap = (kind: 'light' | 'medium' | 'success' = 'light') => {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

const heartColors = [c.coral, c.sun, '#FF3D7F', c.mint, '#9DB8FF'];
function Heart({ onDone, seed }: { onDone: () => void; seed: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: nativeDriver }).start(onDone); }, [v, onDone]);
  const drift = (seed % 2 ? 1 : -1) * (20 + (seed % 30));
  const color = heartColors[seed % heartColors.length];
  return (
    <Animated.View pointerEvents="none" style={[fx.heart, {
      opacity: v.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 0.9, 0] }),
      transform: [
        { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -260] }) },
        { translateX: v.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [0, drift, -drift / 2, drift / 3] }) },
        { scale: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0.3, 1.1, 0.8] }) },
      ],
    }]}>
      <Icon name="heart" size={30} color={color} fill={color} />
    </Animated.View>
  );
}

export function useHearts() {
  const [hearts, setHearts] = useState<number[]>([]);
  const n = useRef(0);
  const burst = useCallback((count = 1) => {
    tap();
    const add: number[] = [];
    for (let i = 0; i < count; i++) add.push(n.current++);
    setHearts((h) => [...h.slice(-24), ...add]);
  }, []);
  const layer = (
    <View pointerEvents="none" style={fx.heartLayer}>
      {hearts.map((k) => <Heart key={k} seed={k * 7919} onDone={() => setHearts((h) => h.filter((x) => x !== k))} />)}
    </View>
  );
  return { layer, burst };
}

export function JoinBanner({ name, k }: { name: string; k: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    Animated.sequence([
      Animated.spring(v, { toValue: 1, useNativeDriver: nativeDriver, speed: 14, bounciness: 6 }),
      Animated.delay(1600),
      Animated.timing(v, { toValue: 2, duration: 300, useNativeDriver: nativeDriver }),
    ]).start();
  }, [k, v]);
  return (
    <Animated.View pointerEvents="none" style={[fx.join, { opacity: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1, 2], outputRange: [-220, 0, 0] }) }] }]}>
      <Icon name="bolt" size={14} color={c.ink} fill={c.ink} />
      <Text style={fx.joinT} numberOfLines={1}><Text style={{ fontFamily: font.bold }}>{name}</Text> joined</Text>
    </Animated.View>
  );
}

export type Combo = { k: number; from: string; gift: Gift; count: number };
export function useCombos() {
  const [items, setItems] = useState<Combo[]>([]);
  const k = useRef(0);
  const push = useCallback((from: string, gift: Gift) => {
    setItems((all) => {
      const now = Date.now();
      const hit = all.find((x) => x.from === from && x.gift.id === gift.id && now - x.k < 3500);
      if (hit) return all.map((x) => (x === hit ? { ...x, count: x.count + 1, k: now } : x));
      k.current++;
      return [...all.slice(-1), { k: now + k.current / 1000, from, gift, count: 1 }];
    });
  }, []);
  useEffect(() => {
    const t = setInterval(() => setItems((all) => all.filter((x) => Date.now() - x.k < 3500)), 500);
    return () => clearInterval(t);
  }, []);
  const layer = (
    <View pointerEvents="none" style={fx.combos}>
      {items.map((x) => <ComboRow key={x.from + x.gift.id} item={x} />)}
    </View>
  );
  return { layer, push };
}

function ComboRow({ item }: { item: Combo }) {
  const enter = useRef(new Animated.Value(0)).current;
  const bump = useRef(new Animated.Value(1)).current;
  useEffect(() => { Animated.spring(enter, { toValue: 1, useNativeDriver: nativeDriver, bounciness: 8 }).start(); }, [enter]);
  useEffect(() => {
    bump.setValue(1.6);
    Animated.spring(bump, { toValue: 1, useNativeDriver: nativeDriver, bounciness: 14 }).start();
  }, [item.count, bump]);
  return (
    <Animated.View style={[fx.combo, { opacity: enter, transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [-200, 0] }) }] }]}>
      <View style={[fx.comboPill, { backgroundColor: item.gift.colors[1] + 'E6' }]}>
        <View><Text style={fx.comboN} numberOfLines={1}>{item.from}</Text><Text style={fx.comboS} numberOfLines={1}>sent {item.gift.name}</Text></View>
        <View style={fx.comboArt}><GiftArt id={item.gift.id} size={34} /></View>
      </View>
      <Animated.Text style={[fx.comboX, { transform: [{ scale: bump }] }]}>x{item.count}</Animated.Text>
    </Animated.View>
  );
}

const fx = StyleSheet.create({
  heartLayer: { position: 'absolute', right: 24, bottom: 90, width: 60, height: 300, zIndex: 8 },
  heart: { position: 'absolute', bottom: 0, left: 14 },
  join: { position: 'absolute', left: 12, top: '42%', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.sun, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, maxWidth: '70%', zIndex: 6 },
  joinT: { fontFamily: font.regular, fontSize: 13, color: c.ink },
  combos: { position: 'absolute', left: 10, top: '30%', gap: 8, zIndex: 7 },
  combo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  comboPill: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 999, paddingLeft: 14, paddingRight: 4, paddingVertical: 2, minWidth: 170 },
  comboN: { fontFamily: font.bold, color: '#fff', fontSize: 13, maxWidth: 110 },
  comboS: { fontFamily: font.regular, color: '#FFFFFFDD', fontSize: 12, maxWidth: 110 },
  comboArt: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#FFFFFFF0', alignItems: 'center', justifyContent: 'center' },
  comboX: { fontFamily: font.black, color: c.sun, fontSize: 26, fontStyle: 'italic', textShadowColor: '#000', textShadowRadius: 4 },
});

// Counts smoothly from the old value to the new one (wallet balances).
export function CountUp({ value, format = (n: number) => Math.round(n).toLocaleString('en-US'), style }: { value: number; format?: (n: number) => string; style?: object }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = Date.now(), a = from.current, b = value;
    if (a === b) return;
    let raf = 0;
    const step = () => {
      const t = Math.min(1, (Date.now() - start) / 700);
      const e = 1 - (1 - t) ** 3;
      setShown(a + (b - a) * e);
      if (t < 1) raf = requestAnimationFrame(step); else from.current = b;
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); from.current = b; };
  }, [value]);
  return <Text style={style}>{format(shown)}</Text>;
}

export function FloatIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: object }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(v, { toValue: 1, delay, useNativeDriver: nativeDriver, speed: 10, bounciness: 8 }).start(); }, [v, delay]);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }]}>{children}</Animated.View>;
}
