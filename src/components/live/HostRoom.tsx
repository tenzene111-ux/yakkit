import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gift } from '@/data/seed';
import { nu, useApp } from '@/store';
import { c, fmt, font } from '@/theme';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { Scene } from '../Scene';
import { Sheet } from '../Sheet';
import { toast } from '../Toast';
import { JoinBanner, tap, useCombos, useHearts } from '../fx';
import { ChatInput, ChatList, Flying, s as sh, useRoomSim } from './shared';

// "Go live" as a host. The camera feed and real viewers arrive with LiveKit; here the room is simulated.
export function HostRoom() {
  const insets = useSafeAreaInsets();
  const me = useApp((s) => s.me);
  const [muted, setMuted] = useState(false);
  const [secs, setSecs] = useState(0);
  const [ended, setEnded] = useState(false);
  const [flying, setFlying] = useState<{ k: number; gift: Gift; from: string } | null>(null);
  const got = useRef({ coins: 0, nu: 0, gifts: 0 });
  const hearts = useHearts();
  const combos = useCombos();
  const { msgs, add, viewers, join } = useRoomSim({
    welcome: 'You are live (demo). Viewers and gifts here are simulated until streaming is connected.',
    viewers: 3, giftRate: 0.25, active: !ended,
    onGift: (g, from) => {
      useApp.getState().receiveGiftAsHost(g.cost, from);
      got.current.coins += g.cost; got.current.gifts += 1; got.current.nu = useApp.getState().ledger.filter((l) => l.kind === 'earning').slice(0, got.current.gifts).reduce((x, l) => x + (l.nu ?? 0), 0);
      combos.push(from, g); tap(); hearts.burst(2);
      if (g.cost >= 100) setFlying({ k: Date.now(), gift: g, from });
    },
  });
  useEffect(() => { if (ended) return; const t = setInterval(() => setSecs((x) => x + 1), 1000); return () => clearInterval(t); }, [ended]);
  const end = () => { setEnded(true); useApp.getState().addLiveMinutes(Math.max(1, Math.round(secs / 60))); };
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Scene kind="sunset" host={c.coral} active={!ended} />
      <LinearGradient pointerEvents="none" colors={['#000000AA', 'transparent']} style={[h.fade, { top: 0, height: insets.top + 120 }]} />
      <LinearGradient pointerEvents="none" colors={['transparent', '#000000B3']} style={[h.fade, { bottom: 0, height: '45%' }]} />
      <View style={[h.top, { paddingTop: insets.top + 10 }]}>
        <View style={h.me}><Avatar id="me" size={36} /><View><Text style={h.meN}>{me.name}</Text><Text style={h.meS}>Live · {clock}</Text></View></View>
        <View style={sh.pill}><Icon name="eye" size={14} /><Text style={sh.pillT}>{fmt(viewers)}</Text></View>
        <Pressable onPress={end} style={h.end} accessibilityLabel="End live"><Text style={h.endT}>End</Text></Pressable>
      </View>
      <View style={[h.side, { top: insets.top + 80 }]}>
        <Pressable onPress={() => setMuted(!muted)} style={sh.round} accessibilityLabel={muted ? 'Unmute microphone' : 'Mute microphone'}><Icon name={muted ? 'micOff' : 'mic'} /></Pressable>
        <Pressable onPress={() => toast('Camera switching comes with live video')} style={sh.round} accessibilityLabel="Switch camera"><Icon name="video" /></Pressable>
      </View>
      {combos.layer}
      {join && <JoinBanner key={join.k} name={join.name} k={join.k} />}
      {hearts.layer}
      {flying && <Flying key={flying.k} gift={flying.gift} from={flying.from} onDone={() => setFlying(null)} />}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[h.bottom, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <ChatList msgs={msgs} />
        <ChatInput onSend={(t) => add({ who: me.name + ' (host)', text: t, kind: 'me' })} />
      </KeyboardAvoidingView>
      <Sheet open={ended} onClose={() => router.back()} title="Live ended">
        <View style={h.sum}>
          {[['Duration', clock], ['Gifts', String(got.current.gifts)], ['Coins', fmt(got.current.coins)], ['You earned', nu(Math.round(got.current.nu * 100) / 100)]].map(([l, v]) => (
            <View key={l} style={h.sumC}><Text style={h.sumN}>{v}</Text><Text style={h.sumL}>{l}</Text></View>
          ))}
        </View>
        <Button label="Done" onPress={() => router.back()} style={{ marginTop: 14, marginBottom: 6 }} />
      </Sheet>
    </View>
  );
}

const h = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0 },
  top: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  me: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  meN: { fontFamily: font.bold, color: '#fff', fontSize: 14 },
  meS: { fontFamily: font.medium, color: c.sun, fontSize: 12 },
  end: { backgroundColor: c.coral, borderRadius: 999, paddingHorizontal: 16, minHeight: 36, justifyContent: 'center' },
  endT: { fontFamily: font.bold, color: '#fff', fontSize: 14 },
  side: { position: 'absolute', right: 12, gap: 10 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sum: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sumC: { width: '48%', flexGrow: 1, backgroundColor: c.paper, borderRadius: 16, padding: 12 },
  sumN: { fontFamily: font.black, fontSize: 20, color: c.ink },
  sumL: { fontFamily: font.regular, fontSize: 13, color: c.mute },
});
