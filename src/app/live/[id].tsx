import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Coin, GiftArt, Icon } from '@/components/Icon';
import { Scene } from '@/components/Scene';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { chatLines, chatNames, creators, Gift, gifts, liveRooms } from '@/data/seed';
import { useApp } from '@/store';
import { c, fmt, font, nativeDriver } from '@/theme';

type Msg = { k: number; who: string; text: string; kind?: 'gift' | 'sys' | 'me' };
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

function Flying({ gift, from, onDone }: { gift: Gift; from: string; onDone: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 1900, useNativeDriver: nativeDriver }).start(onDone); }, [v, onDone]);
  return (
    <Animated.View pointerEvents="none" style={[s.fly, {
      opacity: v.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 1, 0] }),
      transform: [{ scale: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.2, 1.15, 0.9] }) }, { translateY: v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0, -20, -150] }) }],
    }]}>
      <GiftArt id={gift.id} size={160} />
      <Text style={s.flyT}>{from} sent {gift.name}</Text>
    </Animated.View>
  );
}

export default function Room() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const room = liveRooms.find((r) => r.id === id);
  const insets = useSafeAreaInsets();
  const me = useApp((s) => s.me);
  const coins = useApp((s) => s.coins);
  const followed = useApp((s) => (room ? !!s.following[room.by] : false));
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [viewers, setViewers] = useState(room?.viewers ?? 0);
  const [heat, setHeat] = useState(0);
  const [text, setText] = useState('');
  const [giftOpen, setGiftOpen] = useState(false);
  const [sel, setSel] = useState('bubble');
  const [flying, setFlying] = useState<{ k: number; gift: Gift } | null>(null);
  const list = useRef<FlatList<Msg>>(null);
  const k = useRef(0);

  const add = (m: Omit<Msg, 'k'>) => setMsgs((all) => [...all.slice(-40), { ...m, k: k.current++ }]);

  useEffect(() => {
    if (!room) return;
    add({ who: '', text: `Welcome to ${creators[room.by].name}'s room. Be kind, have fun.`, kind: 'sys' });
    const t = setInterval(() => {
      add({ who: pick(chatNames), text: pick(chatLines) });
      setViewers((v) => Math.max(50, v + Math.round((Math.random() - 0.4) * 18)));
      if (Math.random() < 0.12) { const g = pick(gifts.slice(0, 2)); add({ who: pick(chatNames), text: `sent a ${g.name}`, kind: 'gift' }); setHeat((h) => h + g.cost); }
    }, 1500);
    return () => clearInterval(t);
  }, [room]);

  if (!room) return <Redirect href="/live" />;
  const host = creators[room.by];

  const send = () => { const t = text.trim(); if (!t) return; add({ who: me.name, text: t, kind: 'me' }); setText(''); };
  const sendGift = () => {
    const g = gifts.find((x) => x.id === sel)!;
    if (!useApp.getState().spend(g.cost)) { toast('Not enough coins'); return; }
    setGiftOpen(false);
    setFlying({ k: Date.now(), gift: g });
    add({ who: me.name, text: `sent a ${g.name}`, kind: 'gift' });
    setHeat((h) => h + g.cost);
    setTimeout(() => add({ who: host.name, text: `Thank you ${me.name}!` }), 1200);
  };
  const follow = () => { useApp.getState().toggleFollow(host.id); if (!followed) add({ who: '', text: `${me.name} followed the host`, kind: 'sys' }); };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Scene kind={room.scene} host={host.color} />
      <LinearGradient pointerEvents="none" colors={['#000000AA', 'transparent']} style={[s.topFade, { height: insets.top + 120 }]} />
      <LinearGradient pointerEvents="none" colors={['transparent', '#000000B3']} style={s.botFade} />

      <View style={[s.top, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.push(`/user/${host.id}`)} style={s.host} accessibilityLabel={`Open ${host.name}'s profile`}>
          <Avatar id={host.id} size={36} />
          <View style={{ flexShrink: 1 }}>
            <Text style={s.hostN} numberOfLines={1}>{host.name}</Text>
            <Text style={s.hostT} numberOfLines={1}>{room.title}</Text>
          </View>
          <Pressable onPress={follow} style={[s.follow, followed && { backgroundColor: '#FFFFFF2E' }]} accessibilityRole="button">
            <Text style={s.followT}>{followed ? 'Following' : 'Follow'}</Text>
          </Pressable>
        </Pressable>
        <View style={s.vw}><Icon name="eye" size={14} /><Text style={s.vwT}>{fmt(viewers)}</Text></View>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/live'))} style={s.close} accessibilityLabel="Leave room"><Icon name="x" /></Pressable>
      </View>
      <View style={[s.heat, { top: insets.top + 64 }]}>
        <Text style={s.heatL}>Room heat</Text>
        <View style={s.bar}><LinearGradient colors={[c.sun, c.coral]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${Math.min(100, heat / 5)}%`, height: '100%' }} /></View>
        <Text style={s.heatN}>{fmt(heat)}</Text>
      </View>

      {flying && <Flying key={flying.k} gift={flying.gift} from={me.name} onDone={() => setFlying(null)} />}

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.bottom}>
        <FlatList
          ref={list}
          data={msgs}
          keyExtractor={(m) => String(m.k)}
          style={s.chat}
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
        <View style={[s.bar2, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <TextInput value={text} onChangeText={setText} onSubmitEditing={send} placeholder="Say something…" placeholderTextColor="#E8DCD4" style={s.input} maxLength={120} returnKeyType="send" accessibilityLabel="Chat message" />
          <Pressable onPress={() => setGiftOpen(true)} accessibilityLabel="Send a gift">
            <LinearGradient colors={[c.sun, c.coral]} style={s.giftBtn}><Icon name="gift" color={c.ink} /></LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Sheet open={giftOpen} onClose={() => setGiftOpen(false)} title="Send a gift" dark>
        <View style={s.gifts}>
          {gifts.map((g) => (
            <Pressable key={g.id} onPress={() => setSel(g.id)} style={[s.gift, sel === g.id && s.giftOn]} accessibilityRole="radio" accessibilityState={{ selected: sel === g.id }}>
              <GiftArt id={g.id} size={54} />
              <Text style={s.giftN} numberOfLines={1}>{g.name}</Text>
              <View style={s.cost}><Coin size={13} /><Text style={s.costT}>{g.cost}</Text></View>
            </Pressable>
          ))}
        </View>
        <View style={s.wallet}>
          <View style={s.cost}><Coin size={18} /><Text style={[s.costT, { fontSize: 17 }]}>{fmt(coins)}</Text><Text style={s.walletL}> coins</Text></View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="+300 demo" kind="ghost" onPress={() => { useApp.getState().topUp(300); toast('+300 demo coins'); }} />
            <Button label="Send" onPress={sendGift} />
          </View>
        </View>
        <Text style={s.note}>Demo coins. Real coins will be bought through the App Store and Google Play.</Text>
      </Sheet>
    </View>
  );
}

const s = StyleSheet.create({
  topFade: { position: 'absolute', top: 0, left: 0, right: 0 },
  botFade: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '45%' },
  top: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  host: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#00000080', borderRadius: 999, padding: 4, paddingRight: 4 },
  hostN: { fontFamily: font.bold, color: '#fff', fontSize: 14 },
  hostT: { fontFamily: font.regular, color: c.creamMute, fontSize: 12 },
  follow: { marginLeft: 'auto', backgroundColor: c.coral, borderRadius: 999, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center' },
  followT: { fontFamily: font.bold, color: '#fff', fontSize: 13 },
  vw: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#00000080', borderRadius: 999, paddingHorizontal: 10, minHeight: 32 },
  vwT: { fontFamily: font.medium, color: '#fff', fontSize: 13 },
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  heat: { position: 'absolute', left: 12, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#00000080', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  heatL: { fontFamily: font.medium, color: '#fff', fontSize: 12 },
  bar: { width: 90, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF33', overflow: 'hidden' },
  heatN: { fontFamily: font.bold, color: c.sun, fontSize: 12 },
  fly: { position: 'absolute', alignSelf: 'center', top: '30%', alignItems: 'center' },
  flyT: { fontFamily: font.black, color: '#fff', fontSize: 17, textShadowColor: '#000', textShadowRadius: 6 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  chat: { maxHeight: 260, paddingHorizontal: 12, marginRight: 70 },
  msg: { alignSelf: 'flex-start', backgroundColor: '#0000008C', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, maxWidth: '100%' },
  msgGift: { backgroundColor: '#FF4F2ED9' },
  msgMe: { backgroundColor: '#FFFFFF2E' },
  msgT: { fontFamily: font.regular, color: '#fff', fontSize: 14, lineHeight: 19 },
  msgN: { fontFamily: font.medium, color: c.sun },
  bar2: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 12, paddingTop: 10 },
  input: { flex: 1, height: 46, borderRadius: 23, backgroundColor: '#FFFFFF26', paddingHorizontal: 16, color: '#fff', fontSize: 16, fontFamily: font.regular },
  giftBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  gifts: { flexDirection: 'row', gap: 8 },
  gift: { flex: 1, alignItems: 'center', backgroundColor: c.night, borderRadius: 16, paddingVertical: 10, borderWidth: 2, borderColor: 'transparent' },
  giftOn: { borderColor: c.coral },
  giftN: { fontFamily: font.medium, color: c.cream, fontSize: 13 },
  cost: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  costT: { fontFamily: font.bold, color: c.sun, fontSize: 13 },
  wallet: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, flexWrap: 'wrap', gap: 10 },
  walletL: { fontFamily: font.regular, color: c.creamMute, fontSize: 15 },
  note: { fontFamily: font.regular, color: c.creamMute, fontSize: 13, marginTop: 12, marginBottom: 4 },
});
