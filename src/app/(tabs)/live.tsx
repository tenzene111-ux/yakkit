import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { Scene } from '@/components/Scene';
import { creators, LiveRoom, liveRooms } from '@/data/seed';
import { useApp } from '@/store';
import { c, fmt, font, nativeDriver } from '@/theme';

function Pulse() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: nativeDriver }), Animated.timing(v, { toValue: 0, duration: 700, useNativeDriver: nativeDriver })]));
    a.start(); return () => a.stop();
  }, [v]);
  return <Animated.View style={[s.pulse, { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.25] }) }]} />;
}

function Badge({ viewers }: { viewers: number }) {
  return (
    <View style={s.badge}>
      <View style={s.liveTag}><Pulse /><Text style={s.liveT}>LIVE</Text></View>
      <View style={s.vw}><Icon name="eye" size={13} color="#fff" /><Text style={s.vwT}>{fmt(viewers)}</Text></View>
    </View>
  );
}

function Card({ room, big }: { room: LiveRoom; big?: boolean }) {
  const u = creators[room.by];
  return (
    <Pressable onPress={() => router.push(`/live/${room.id}`)} style={({ pressed }) => [big ? s.big : s.card, pressed && { transform: [{ scale: 0.98 }] }]} accessibilityLabel={`Join ${u.name}'s live: ${room.title}`}>
      <Scene kind={room.scene} host={u.color} active={!!big} />
      <LinearGradient colors={['transparent', '#000000D9']} style={s.fade} />
      <Badge viewers={room.viewers} />
      {room.kind && room.kind !== 'video' && <View style={s.kind}><Icon name={room.kind === 'audio' ? 'mic' : 'trophy'} size={13} /><Text style={s.kindT}>{room.kind === 'audio' ? 'Audio' : 'PK'}</Text></View>}
      <View style={s.info}>
        <Text style={big ? s.bigTitle : s.title} numberOfLines={2}>{room.title}</Text>
        <View style={s.who}><Avatar id={room.by} size={22} /><Text style={s.whoT} numberOfLines={1}>{u.name}</Text></View>
      </View>
    </Pressable>
  );
}

export default function Live() {
  const insets = useSafeAreaInsets();
  const topics = ['For you', 'Bhutan', 'Popular', 'Audio', 'PK', 'Following'];
  const [topic, setTopic] = useState('For you');
  const following = useApp((st) => st.following);
  const blocked = useApp((st) => st.blocked);
  const isHost = useApp((st) => st.host.status === 'approved');
  const base = liveRooms.filter((r) => !blocked[r.by]);
  const rooms = (topic === 'Popular' ? [...base].sort((a, b) => b.viewers - a.viewers)
    : topic === 'Bhutan' ? base.filter((r) => r.country === 'BT')
    : topic === 'Audio' ? base.filter((r) => r.kind === 'audio')
    : topic === 'PK' ? base.filter((r) => r.kind === 'pk')
    : topic === 'Following' ? base.filter((r) => following[r.by])
    : base);
  const hot = [...new Set(base.map((r) => r.by))];
  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const [first, ...rest] = rooms;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.paper }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 28 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.coral} colors={[c.coral]} />}>
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Text style={s.h1}>Live now</Text>
          <Text style={s.sub}>{base.reduce((a, r) => a + r.viewers, 0).toLocaleString('en-US')} people watching</Text>
        </View>
        <Pressable onPress={() => router.push('/discover')} style={s.iconB} accessibilityLabel="Search and discover"><Icon name="search" color={c.ink} /></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingTop: 14 }}>
        {hot.map((id) => (
          <Pressable key={id} onPress={() => router.push(`/live/${base.find((r) => r.by === id)!.id}`)} style={{ alignItems: 'center', width: 64 }} accessibilityLabel={`${creators[id].name} is live`}>
            <View style={s.ring}><Avatar id={id} size={54} ring={c.paper} /></View>
            <Text style={s.hotT} numberOfLines={1}>{creators[id].name.split(' ')[0]}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 14 }}>
        {topics.map((t) => (
          <Pressable key={t} onPress={() => setTopic(t)} style={[s.chip, topic === t && s.chipOn]} accessibilityRole="tab" accessibilityState={{ selected: topic === t }}>
            <Text style={[s.chipT, topic === t && { color: '#fff' }]}>{t}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {!first && <Text style={s.empty}>No one is live here right now.</Text>}
      {first && <Card room={first} big />}
      <View style={s.grid}>{rest.map((r) => <View key={r.id} style={{ width: '48.5%' }}><Card room={r} /></View>)}</View>
      <Pressable onPress={() => router.push(isHost ? '/live/host' : '/host')} style={s.go} accessibilityRole="button">
        <View style={s.goIcon}><Icon name="video" color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text style={s.goT}>Go live</Text>
          <Text style={s.goS}>{isHost ? 'Start a live room now. Viewers and gifts are simulated until live video is connected.' : 'Apply in the Host Centre to go live and earn from gifts.'}</Text>
        </View>
        <Icon name="chevron" color="#fff" />
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center' },
  iconB: { width: 46, height: 46, borderRadius: 23, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
  ring: { padding: 2, borderRadius: 32, borderWidth: 2, borderColor: c.coral },
  hotT: { fontFamily: font.medium, fontSize: 12, color: c.ink, marginTop: 4 },
  empty: { fontFamily: font.regular, color: c.mute, textAlign: 'center', padding: 30 },
  kind: { position: 'absolute', top: 10, right: 10, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: c.ink, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  kindT: { fontFamily: font.bold, color: '#fff', fontSize: 12 },
  h1: { fontFamily: font.black, fontSize: 34, color: c.ink, letterSpacing: -0.6 },
  sub: { fontFamily: font.regular, fontSize: 15, color: c.mute },
  chip: { paddingHorizontal: 16, minHeight: 38, justifyContent: 'center', borderRadius: 999, backgroundColor: c.card, borderWidth: 1, borderColor: c.line },
  chipOn: { backgroundColor: c.ink, borderColor: c.ink },
  chipT: { fontFamily: font.medium, fontSize: 15, color: c.ink },
  big: { height: 360, borderRadius: 26, overflow: 'hidden', backgroundColor: '#000' },
  card: { aspectRatio: 0.75, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' },
  badge: { position: 'absolute', top: 10, left: 10, flexDirection: 'row', gap: 6 },
  liveTag: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: c.coral, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  pulse: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  liveT: { fontFamily: font.bold, color: '#fff', fontSize: 12 },
  vw: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#0009', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  vwT: { fontFamily: font.medium, color: '#fff', fontSize: 12 },
  info: { position: 'absolute', left: 12, right: 12, bottom: 12, gap: 6 },
  title: { fontFamily: font.bold, color: '#fff', fontSize: 15, lineHeight: 19 },
  bigTitle: { fontFamily: font.black, color: '#fff', fontSize: 24, lineHeight: 27, letterSpacing: -0.3 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  whoT: { fontFamily: font.medium, color: c.creamMute, fontSize: 13, flexShrink: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginTop: 12 },
  go: { flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: c.ink, borderRadius: 22, padding: 16, marginTop: 16 },
  goIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: c.coral, alignItems: 'center', justifyContent: 'center' },
  goT: { fontFamily: font.bold, color: '#fff', fontSize: 17 },
  goS: { fontFamily: font.regular, color: c.creamMute, fontSize: 14, lineHeight: 19 },
});
