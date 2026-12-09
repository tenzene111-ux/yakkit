import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { creators, Gift, LiveRoom } from '@/data/seed';
import { useApp } from '@/store';
import { c, fmt, font } from '@/theme';
import { ReportSheet } from '../ReportSheet';
import { Scene } from '../Scene';
import { toast } from '../Toast';
import { JoinBanner, tap, useCombos, useHearts } from '../fx';
import { ChatInput, ChatList, Flying, GiftSheet, useRoomSim } from './shared';
import { TopBar } from './TopBar';

const PK_SECONDS = 180;

export function VideoRoom({ room }: { room: LiveRoom }) {
  const insets = useSafeAreaInsets();
  const me = useApp((s) => s.me);
  const host = creators[room.by];
  const rival = room.kind === 'pk' && room.vs ? creators[room.vs] : null;
  const [heat, setHeat] = useState(0);
  const [score, setScore] = useState<[number, number]>([1200, 980]);
  const [left, setLeft] = useState(PK_SECONDS);
  const [giftOpen, setGiftOpen] = useState(false);
  const [side, setSide] = useState<0 | 1>(0);
  const [menu, setMenu] = useState(false);
  const [flying, setFlying] = useState<{ k: number; gift: Gift } | null>(null);
  const hearts = useHearts();
  const combos = useCombos();
  const { msgs, add, viewers, join } = useRoomSim({
    welcome: rival ? `PK battle! Gifts add points to your side. ${host.name} vs ${rival.name}.` : `Welcome to ${host.name}'s room. Be kind, have fun.`,
    viewers: room.viewers,
    onGift: (g, from) => { combos.push(from, g); setHeat((h) => h + g.cost); if (rival) setScore((sc) => (Math.random() < 0.5 ? [sc[0] + g.cost, sc[1]] : [sc[0], sc[1] + g.cost])); },
  });

  useEffect(() => {
    if (!rival) return;
    const t = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [rival]);
  useEffect(() => {
    if (rival && left === 0) add({ who: '', text: score[0] >= score[1] ? `${host.name} wins the PK!` : `${rival.name} wins the PK!`, kind: 'sys' });
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendGift = (g: Gift) => {
    const to = rival && side === 1 ? rival.id : host.id;
    if (!useApp.getState().sendGift(g.name, g.cost, to)) { toast('Not enough coins. Recharge in your wallet.'); return; }
    setGiftOpen(false);
    tap('success');
    combos.push(me.name, g);
    if (g.cost >= 100) setFlying({ k: Date.now(), gift: g });
    add({ who: me.name, text: `sent a ${g.name}${rival ? ` to ${creators[to].name.split(' ')[0]}` : ''}`, kind: 'gift' });
    setHeat((h) => h + g.cost);
    if (rival && left > 0) setScore((sc) => (side === 0 ? [sc[0] + g.cost, sc[1]] : [sc[0], sc[1] + g.cost]));
    setTimeout(() => add({ who: creators[to].name, text: me.name === 'You' ? 'Thank you so much!' : `Thank you ${me.name}!` }), 1200);
  };

  const total = score[0] + score[1];
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => hearts.burst(1)} accessibilityLabel="Tap to send hearts" />
      {rival ? (
        <View style={[StyleSheet.absoluteFill, { flexDirection: 'row', top: insets.top + 110, bottom: '42%' }]}>
          <View style={v.half}><Scene kind={room.scene} host={host.color} /><Text style={v.tag}>{host.name.split(' ')[0]}</Text></View>
          <View style={v.half}><Scene kind="city" host={rival.color} /><Text style={v.tag}>{rival.name.split(' ')[0]}</Text></View>
        </View>
      ) : <Scene kind={room.scene} host={host.color} />}
      <LinearGradient pointerEvents="none" colors={['#000000AA', 'transparent']} style={[v.topFade, { height: insets.top + 120 }]} />
      <LinearGradient pointerEvents="none" colors={['transparent', '#000000B3']} style={v.botFade} />
      <TopBar hostId={host.id} title={room.title} viewers={viewers} onMore={() => setMenu(true)} onFollow={(now) => now && add({ who: '', text: `${me.name} followed the host`, kind: 'sys' })} />

      {rival ? (
        <View style={[v.pk, { top: insets.top + 62 }]}>
          <View style={v.pkBar}>
            <View style={{ flex: score[0] / total, backgroundColor: c.coral, justifyContent: 'center', paddingLeft: 8 }}><Text style={v.pkN}>{fmt(score[0])}</Text></View>
            <View style={{ flex: score[1] / total, backgroundColor: '#3D7BFF', justifyContent: 'center', alignItems: 'flex-end', paddingRight: 8 }}><Text style={v.pkN}>{fmt(score[1])}</Text></View>
          </View>
          <View style={v.pkMid}><Text style={v.pkVs}>PK</Text><Text style={v.pkTime}>{left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Ended'}</Text></View>
        </View>
      ) : (
        <View style={[v.heat, { top: insets.top + 64 }]}>
          <Text style={v.heatL}>Room heat</Text>
          <View style={v.bar}><LinearGradient colors={[c.sun, c.coral]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${Math.min(100, heat / 20)}%`, height: '100%' }} /></View>
          <Text style={v.heatN}>{fmt(heat)}</Text>
        </View>
      )}

      {combos.layer}
      {join && <JoinBanner key={join.k} name={join.name} k={join.k} />}
      {hearts.layer}
      {flying && <Flying key={flying.k} gift={flying.gift} from={me.name} onDone={() => setFlying(null)} />}

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[v.bottom, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <ChatList msgs={msgs} />
        <ChatInput onSend={(t) => add({ who: me.name, text: t, kind: 'me' })} onGift={() => setGiftOpen(true)} onHeart={() => hearts.burst(3)} />
      </KeyboardAvoidingView>

      <GiftSheet open={giftOpen} onClose={() => setGiftOpen(false)} onSend={(g) => sendGift(g)} title={rival ? 'Gift a side' : 'Send a gift'}
        top={rival ? (
          <View style={v.sidePick}>
            {[host, rival].map((h, i) => (
              <Pressable key={h.id} onPress={() => setSide(i as 0 | 1)} style={[v.sideB, side === i && { backgroundColor: i === 0 ? c.coral : '#3D7BFF' }]} accessibilityRole="radio" accessibilityState={{ selected: side === i }}>
                <Text style={v.sideT}>{h.name.split(' ')[0]}</Text>
              </Pressable>
            ))}
          </View>
        ) : undefined} />
      <ReportSheet userId={host.id} open={menu} onClose={() => setMenu(false)} dark />
    </View>
  );
}

const v = StyleSheet.create({
  half: { flex: 1, overflow: 'hidden', borderWidth: 1, borderColor: '#000' },
  tag: { position: 'absolute', left: 8, bottom: 8, fontFamily: font.bold, color: '#fff', backgroundColor: '#0008', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  topFade: { position: 'absolute', top: 0, left: 0, right: 0 },
  botFade: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '45%' },
  heat: { position: 'absolute', left: 12, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#00000080', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  heatL: { fontFamily: font.medium, color: '#fff', fontSize: 12 },
  bar: { width: 90, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF33', overflow: 'hidden' },
  heatN: { fontFamily: font.bold, color: c.sun, fontSize: 12 },
  pk: { position: 'absolute', left: 12, right: 12, alignItems: 'center' },
  pkBar: { flexDirection: 'row', height: 26, borderRadius: 13, overflow: 'hidden', width: '100%' },
  pkN: { fontFamily: font.bold, color: '#fff', fontSize: 13 },
  pkMid: { position: 'absolute', top: -4, alignItems: 'center' },
  pkVs: { fontFamily: font.black, color: '#fff', fontSize: 16, backgroundColor: c.ink, paddingHorizontal: 10, borderRadius: 10, overflow: 'hidden', lineHeight: 34 },
  pkTime: { fontFamily: font.bold, color: '#fff', fontSize: 12, marginTop: 2, backgroundColor: '#0008', paddingHorizontal: 6, borderRadius: 6, overflow: 'hidden' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sidePick: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  sideB: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF1F', borderRadius: 999 },
  sideT: { fontFamily: font.bold, color: '#fff', fontSize: 15 },
});
