import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { creators, Gift, LiveRoom } from '@/data/seed';
import { useApp } from '@/store';
import { c, font, nativeDriver } from '@/theme';
import { Avatar } from '../Avatar';
import { Icon } from '../Icon';
import { ReportSheet } from '../ReportSheet';
import { toast } from '../Toast';
import { JoinBanner, tap, useCombos, useHearts } from '../fx';
import { ChatInput, ChatList, Flying, GiftSheet, pick, s as sh, useRoomSim } from './shared';
import { TopBar } from './TopBar';

type Seat = { who?: string; name?: string; color?: string; muted?: boolean; host?: boolean };
const SEATS = 8;
const palette = ['#FFC53D', '#2EC4A0', '#9DB8FF', '#FF9EC2', '#FFB86B', '#C3A6FF'];

function Speaking({ on, children }: { on: boolean; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) { v.setValue(0); return; }
    const a = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, duration: 600, useNativeDriver: nativeDriver }), Animated.timing(v, { toValue: 0, duration: 600, useNativeDriver: nativeDriver })]));
    a.start(); return () => a.stop();
  }, [on, v]);
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[a.ring, { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.9] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }] }]} />
      {children}
    </View>
  );
}

export function AudioRoom({ room }: { room: LiveRoom }) {
  const insets = useSafeAreaInsets();
  const me = useApp((s) => s.me);
  const host = creators[room.by];
  const [seats, setSeats] = useState<Seat[]>(() => [
    { who: host.id, host: true },
    { name: 'sonam.d', color: palette[0] }, { name: 'kinley', color: palette[1], muted: true }, { name: 'yeshi_', color: palette[2] },
    {}, {}, {}, {},
  ]);
  const [speaking, setSpeaking] = useState(0);
  const [hand, setHand] = useState<'none' | 'raised' | 'onSeat'>('none');
  const [giftOpen, setGiftOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [flying, setFlying] = useState<{ k: number; gift: Gift } | null>(null);
  const hearts = useHearts();
  const combos = useCombos();
  const { msgs, add, viewers, join } = useRoomSim({ welcome: `Audio room: ${room.title}. Raise your hand to ask for a seat.`, viewers: room.viewers, onGift: (g, from) => combos.push(from, g) });

  useEffect(() => {
    const t = setInterval(() => setSpeaking(() => { const live = seats.map((st, i) => (st.who || st.name) && !st.muted ? i : -1).filter((i) => i >= 0); return pick(live); }), 1800);
    return () => clearInterval(t);
  }, [seats]);

  const raise = () => {
    if (hand === 'onSeat') {
      setSeats((all) => all.map((st) => (st.who === 'me' ? {} : st))); setHand('none'); add({ who: '', text: `${me.name} left the seat`, kind: 'sys' }); return;
    }
    if (hand === 'raised') { setHand('none'); return; }
    setHand('raised'); toast('Hand raised. The host will decide.');
    setTimeout(() => {
      setSeats((all) => { const i = all.findIndex((st) => !st.who && !st.name); if (i < 0) { toast('All seats are full'); return all; } const n = [...all]; n[i] = { who: 'me' }; return n; });
      setHand('onSeat'); add({ who: '', text: `${host.name} invited ${me.name} to speak`, kind: 'sys' });
    }, 2500);
  };
  const toggleMute = () => setSeats((all) => all.map((st) => (st.who === 'me' ? { ...st, muted: !st.muted } : st)));
  const mySeat = seats.find((st) => st.who === 'me');
  const sendGift = (g: Gift) => {
    if (!useApp.getState().sendGift(g.name, g.cost, host.id)) { toast('Not enough coins. Recharge in your wallet.'); return; }
    setGiftOpen(false); tap('success'); combos.push(me.name, g); if (g.cost >= 100) setFlying({ k: Date.now(), gift: g }); add({ who: me.name, text: `sent a ${g.name}`, kind: 'gift' });
  };

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={['#2A1648', '#120D0B']} style={StyleSheet.absoluteFill} />
      <TopBar hostId={host.id} title={room.title} viewers={viewers} onMore={() => setMenu(true)} />
      <View style={[a.grid, { marginTop: insets.top + 80 }]}>
        {seats.map((st, i) => {
          const label = st.who ? (st.who === 'me' ? me.name : creators[st.who].name.split(' ')[0]) : st.name;
          return (
            <View key={i} style={a.seat}>
              {st.who || st.name ? (
                <Speaking on={speaking === i && !st.muted}>
                  {st.who ? <Avatar id={st.who} size={62} ring={st.host ? c.sun : undefined} /> : <View style={[a.anon, { backgroundColor: st.color }]}><Text style={a.anonT}>{st.name![0].toUpperCase()}</Text></View>}
                  {st.muted && <View style={a.mute}><Icon name="micOff" size={12} /></View>}
                </Speaking>
              ) : (
                <Pressable onPress={raise} style={a.empty} accessibilityLabel={`Empty seat ${i + 1}`}><Icon name="plus" color={c.creamMute} /></Pressable>
              )}
              <Text style={a.name} numberOfLines={1}>{st.host ? '★ ' : ''}{label ?? `Seat ${i + 1}`}</Text>
            </View>
          );
        })}
      </View>
      {combos.layer}
      {join && <JoinBanner key={join.k} name={join.name} k={join.k} />}
      {hearts.layer}
      {flying && <Flying key={flying.k} gift={flying.gift} from={me.name} onDone={() => setFlying(null)} />}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[a.bottom, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <ChatList msgs={msgs} style={{ marginRight: 12 }} />
        <ChatInput
          onSend={(t) => add({ who: me.name, text: t, kind: 'me' })}
          onGift={() => setGiftOpen(true)}
          onHeart={() => hearts.burst(3)}
          extra={<>
            {mySeat && <Pressable onPress={toggleMute} style={sh.round} accessibilityLabel={mySeat.muted ? 'Unmute' : 'Mute'}><Icon name={mySeat.muted ? 'micOff' : 'mic'} /></Pressable>}
            <Pressable onPress={raise} style={[sh.round, hand !== 'none' && { backgroundColor: hand === 'onSeat' ? c.coral : c.sun }]} accessibilityLabel={hand === 'onSeat' ? 'Leave seat' : hand === 'raised' ? 'Lower hand' : 'Raise hand'}>
              <Icon name="hand" color={hand === 'raised' ? c.ink : '#fff'} />
            </Pressable>
          </>}
        />
      </KeyboardAvoidingView>
      <GiftSheet open={giftOpen} onClose={() => setGiftOpen(false)} onSend={sendGift} />
      <ReportSheet userId={host.id} open={menu} onClose={() => setMenu(false)} dark />
    </View>
  );
}

const a = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, rowGap: 18 },
  seat: { width: '25%', alignItems: 'center', gap: 6 },
  ring: { position: 'absolute', width: 72, height: 72, borderRadius: 36, borderWidth: 3, borderColor: c.mint },
  anon: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  anonT: { fontFamily: font.black, fontSize: 24, color: c.ink },
  empty: { width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderStyle: 'dashed', borderColor: '#FFFFFF40', alignItems: 'center', justifyContent: 'center' },
  mute: { position: 'absolute', right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, backgroundColor: c.coral, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: font.medium, color: c.cream, fontSize: 12, maxWidth: 80 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
