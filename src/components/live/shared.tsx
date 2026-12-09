import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { chatLines, chatNames, Gift, gifts } from '@/data/seed';
import { useApp } from '@/store';
import { c, fmt, font, nativeDriver } from '@/theme';
import { Button } from '../Button';
import { Coin, GiftArt, Icon } from '../Icon';
import { Sheet } from '../Sheet';

export type Msg = { k: number; who: string; text: string; kind?: 'gift' | 'sys' | 'me' };
export const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

// Simulated room activity. The real app receives these over LiveKit data messages / realtime chat.
export function useRoomSim(opts: { welcome: string; viewers: number; onGift?: (g: Gift, from: string) => void; giftRate?: number; active?: boolean }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [join, setJoin] = useState<{ name: string; k: number } | null>(null);
  const [viewers, setViewers] = useState(opts.viewers);
  const k = useRef(0);
  const onGift = useRef(opts.onGift); onGift.current = opts.onGift;
  const add = useCallback((m: Omit<Msg, 'k'>) => setMsgs((all) => [...all.slice(-40), { ...m, k: k.current++ }]), []);
  useEffect(() => { add({ who: '', text: opts.welcome, kind: 'sys' }); }, [add, opts.welcome]);
  useEffect(() => {
    if (opts.active === false) return;
    const t = setInterval(() => {
      if (Math.random() < 0.3) setJoin({ name: pick(chatNames), k: Date.now() });
      else add({ who: pick(chatNames), text: pick(chatLines) });
      setViewers((v) => Math.max(1, v + Math.round((Math.random() - 0.4) * (v > 100 ? 18 : 3))));
      if (Math.random() < (opts.giftRate ?? 0.12)) {
        const g = pick(gifts.slice(0, 3)); const from = pick(chatNames);
        add({ who: from, text: `sent a ${g.name}`, kind: 'gift' });
        onGift.current?.(g, from);
      }
    }, 1500);
    return () => clearInterval(t);
  }, [add, opts.active, opts.giftRate]);
  return { msgs, add, viewers, join };
}

export function Flying({ gift, from, onDone }: { gift: Gift; from: string; onDone: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  const car = gift.id === 'supercar';
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: car ? 2600 : 1900, easing: car ? Easing.inOut(Easing.cubic) : undefined, useNativeDriver: nativeDriver }).start(onDone); }, [v, onDone, car]);
  if (car) return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 10 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: v.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 0.45, 0.45, 0] }) }]} />
      <Animated.View style={[s.car, { transform: [{ translateX: v.interpolate({ inputRange: [0, 0.4, 0.6, 1], outputRange: [-420, 0, 0, 480] }) }] }]}>
        <GiftArt id="supercar" size={260} />
      </Animated.View>
      <Animated.Text style={[s.carT, { opacity: v.interpolate({ inputRange: [0, 0.3, 0.8, 1], outputRange: [0, 1, 1, 0] }) }]}>{from} sent a Supercar!</Animated.Text>
    </View>
  );
  return (
    <Animated.View pointerEvents="none" style={[s.fly, {
      opacity: v.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 1, 0] }),
      transform: [{ scale: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.2, 1.15, 0.9] }) }, { translateY: v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0, -20, -150] }) }],
    }]}>
      <GiftArt id={gift.id} size={gift.cost >= 500 ? 200 : 150} />
      <Text style={s.flyT}>{from} sent {gift.name}</Text>
    </Animated.View>
  );
}

export function ChatList({ msgs, style }: { msgs: Msg[]; style?: object }) {
  const list = useRef<FlatList<Msg>>(null);
  return (
    <FlatList
      ref={list}
      data={msgs}
      keyExtractor={(m) => String(m.k)}
      style={[s.chat, style]}
      contentContainerStyle={{ gap: 6, justifyContent: 'flex-end', flexGrow: 1 }}
      onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
      showsVerticalScrollIndicator={false}
      renderItem={({ item: m }) => (
        <View style={[s.msg, m.kind === 'gift' && s.msgGift, m.kind === 'me' && s.msgMe]}>
          <Text style={[s.msgT, m.kind === 'sys' && { color: c.creamMute, fontSize: 13 }]}>
            {!!m.who && <Text style={[s.msgN, m.kind === 'gift' && { color: '#fff' }]}>{m.who}  </Text>}{m.text}
          </Text>
        </View>
      )}
    />
  );
}

export function ChatInput({ onSend, onGift, extra, onHeart }: { onSend: (t: string) => void; onGift?: () => void; extra?: React.ReactNode; onHeart?: () => void }) {
  const [text, setText] = useState('');
  const send = () => { const t = text.trim(); if (!t) return; onSend(t); setText(''); };
  return (
    <View style={s.bar}>
      <TextInput value={text} onChangeText={setText} onSubmitEditing={send} placeholder="Say something…" placeholderTextColor="#E8DCD4" style={s.input} maxLength={120} returnKeyType="send" accessibilityLabel="Chat message" />
      {extra}
      {onHeart && <Pressable onPress={onHeart} style={s.round} accessibilityLabel="Send hearts"><Icon name="heart" color={c.coral} fill={c.coral} /></Pressable>}
      {onGift && (
        <Pressable onPress={onGift} accessibilityLabel="Send a gift">
          <LinearGradient colors={[c.sun, c.coral]} style={s.giftBtn}><Icon name="gift" color={c.ink} /></LinearGradient>
        </Pressable>
      )}
    </View>
  );
}

export function GiftSheet({ open, onClose, onSend, title = 'Send a gift', top }: { open: boolean; onClose: () => void; onSend: (g: Gift) => void; title?: string; top?: React.ReactNode }) {
  const coins = useApp((st) => st.coins);
  const [sel, setSel] = useState('rose');
  const g = gifts.find((x) => x.id === sel)!;
  return (
    <Sheet open={open} onClose={onClose} title={title} dark>
      {top}
      <View style={s.gifts}>
        {gifts.map((x) => (
          <Pressable key={x.id} onPress={() => setSel(x.id)} style={[s.gift, sel === x.id && s.giftOn]} accessibilityRole="radio" accessibilityState={{ selected: sel === x.id }}>
            <GiftArt id={x.id} size={46} />
            <Text style={s.giftN} numberOfLines={1}>{x.name}</Text>
            <View style={s.cost}><Coin size={12} /><Text style={s.costT}>{fmt(x.cost)}</Text></View>
          </Pressable>
        ))}
      </View>
      <View style={s.wallet}>
        <Pressable onPress={() => { onClose(); router.push('/wallet'); }} style={s.cost} accessibilityLabel="Open wallet">
          <Coin size={18} /><Text style={[s.costT, { fontSize: 17 }]}>{fmt(coins)}</Text><Text style={s.walletL}> coins · Recharge ›</Text>
        </Pressable>
        {coins >= g.cost
          ? <Button label={`Send ${g.name}`} onPress={() => onSend(g)} />
          : <Button label="Recharge" kind="soft" onPress={() => { onClose(); router.push('/wallet'); }} />}
      </View>
    </Sheet>
  );
}

export const s = StyleSheet.create({
  car: { position: 'absolute', top: '30%', alignSelf: 'center' },
  carT: { position: 'absolute', top: '58%', alignSelf: 'center', fontFamily: font.black, color: c.sun, fontSize: 22, textShadowColor: '#000', textShadowRadius: 8 },
  fly: { position: 'absolute', alignSelf: 'center', top: '28%', alignItems: 'center', zIndex: 10 },
  flyT: { fontFamily: font.black, color: '#fff', fontSize: 17, textShadowColor: '#000', textShadowRadius: 6 },
  chat: { maxHeight: 240, paddingHorizontal: 12, marginRight: 70 },
  msg: { alignSelf: 'flex-start', backgroundColor: '#0000008C', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, maxWidth: '100%' },
  msgGift: { backgroundColor: '#FF4F2ED9' },
  msgMe: { backgroundColor: '#FFFFFF2E' },
  msgT: { fontFamily: font.regular, color: '#fff', fontSize: 14, lineHeight: 19 },
  msgN: { fontFamily: font.medium, color: c.sun },
  bar: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 12, paddingTop: 10 },
  input: { flex: 1, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF26', paddingHorizontal: 16, color: '#fff', fontSize: 16, fontFamily: font.regular },
  giftBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  gifts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gift: { width: '18%', flexGrow: 1, alignItems: 'center', backgroundColor: c.night, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 2, borderWidth: 2, borderColor: 'transparent' },
  giftOn: { borderColor: c.coral },
  giftN: { fontFamily: font.medium, color: c.cream, fontSize: 12 },
  cost: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  costT: { fontFamily: font.bold, color: c.sun, fontSize: 13 },
  wallet: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 6, flexWrap: 'wrap', gap: 10 },
  walletL: { fontFamily: font.regular, color: c.creamMute, fontSize: 14 },
  round: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF26', alignItems: 'center', justifyContent: 'center' },
  pill: { backgroundColor: '#00000080', borderRadius: 999, paddingHorizontal: 10, minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 4 },
  pillT: { fontFamily: font.medium, color: '#fff', fontSize: 13 },
});
