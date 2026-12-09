import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { Scene } from '@/components/Scene';
import { categories, creators, liveRooms } from '@/data/seed';
import { useApp } from '@/store';
import { c, fmt, font } from '@/theme';

const catIcon: Record<string, string> = { Music: 'note', Gaming: 'bolt', Dance: 'star', Chat: 'chat', Beauty: 'heart', Sports: 'trophy', Lifestyle: 'globe', Audio: 'mic' };

export default function Discover() {
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const blocked = useApp((s) => s.blocked);
  const following = useApp((s) => s.following);
  const ql = q.trim().toLowerCase();
  const people = Object.values(creators).filter((u) => !blocked[u.id] && (!ql || u.name.toLowerCase().includes(ql) || u.handle.includes(ql)));
  const rooms = liveRooms.filter((r) => !blocked[r.by] && (!cat || r.topic === cat || (cat === 'Audio' && r.kind === 'audio')) && (!ql || r.title.toLowerCase().includes(ql) || creators[r.by].name.toLowerCase().includes(ql)));
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.paper }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <View style={s.top}>
        <Pressable onPress={() => router.back()} style={s.back} accessibilityLabel="Back"><Icon name="back" color={c.ink} /></Pressable>
        <View style={s.search}>
          <Icon name="search" size={20} color={c.mute} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search creators, rooms…" placeholderTextColor={c.mute} style={s.input} autoFocus accessibilityLabel="Search" returnKeyType="search" />
        </View>
      </View>
      {!ql && <>
        <View style={s.cats}>
          {categories.map((k) => (
            <Pressable key={k.id} onPress={() => setCat(cat === k.id ? null : k.id)} style={s.cat} accessibilityRole="button" accessibilityState={{ selected: cat === k.id }}>
              <View style={[s.catIcon, { backgroundColor: k.color }, cat === k.id && { borderWidth: 3, borderColor: c.ink }]}><Icon name={catIcon[k.id]} color="#fff" /></View>
              <Text style={[s.catT, cat === k.id && { fontFamily: font.bold }]}>{k.id}</Text>
            </Pressable>
          ))}
        </View>
      </>}
      <Text style={s.h}>{ql ? 'Creators' : 'Top hosts'}</Text>
      {people.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {people.sort((a, b) => b.followers - a.followers).map((u) => (
            <Pressable key={u.id} onPress={() => router.push(`/user/${u.id}`)} style={s.person}>
              <Avatar id={u.id} size={60} />
              <Text style={s.pName} numberOfLines={1}>{u.name}</Text>
              <Text style={s.pSub}>{fmt(u.followers)} followers{following[u.id] ? ' · ✓' : ''}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : <Text style={s.empty}>No creators match “{q}”.</Text>}
      <Text style={s.h}>{cat ? `${cat} rooms` : 'Live rooms'}</Text>
      <View style={s.grid}>
        {rooms.map((r) => (
          <Pressable key={r.id} onPress={() => router.push(`/live/${r.id}`)} style={s.room} accessibilityLabel={`Join ${creators[r.by].name}'s live: ${r.title}`}>
            <Scene kind={r.scene} host={creators[r.by].color} active={false} />
            <View style={s.badge}><Text style={s.badgeT}>LIVE · {fmt(r.viewers)}</Text></View>
            <View style={s.info}><Text style={s.rT} numberOfLines={2}>{r.title}</Text><Text style={s.rS}>{creators[r.by].name}</Text></View>
          </Pressable>
        ))}
      </View>
      {!rooms.length && <Text style={s.empty}>No live rooms here right now.</Text>}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, borderRadius: 999, paddingHorizontal: 14, minHeight: 48 },
  input: { flex: 1, fontFamily: font.regular, fontSize: 16, color: c.ink, minHeight: 46 },
  cats: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 18, rowGap: 14 },
  cat: { width: '25%', alignItems: 'center', gap: 6 },
  catIcon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  catT: { fontFamily: font.medium, fontSize: 13, color: c.ink },
  h: { fontFamily: font.bold, fontSize: 19, color: c.ink, marginTop: 22, marginBottom: 10 },
  person: { width: 96, alignItems: 'center', backgroundColor: c.card, borderRadius: 20, borderWidth: 1, borderColor: c.line, padding: 10, gap: 4 },
  pName: { fontFamily: font.bold, fontSize: 13, color: c.ink },
  pSub: { fontFamily: font.regular, fontSize: 11, color: c.mute, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  room: { width: '48.5%', aspectRatio: 0.78, borderRadius: 20, overflow: 'hidden', backgroundColor: '#000' },
  badge: { position: 'absolute', top: 8, left: 8, backgroundColor: c.coral, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeT: { fontFamily: font.bold, color: '#fff', fontSize: 11 },
  info: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 10, backgroundColor: '#000000A6' },
  rT: { fontFamily: font.bold, color: '#fff', fontSize: 14 },
  rS: { fontFamily: font.regular, color: c.creamMute, fontSize: 12 },
  empty: { fontFamily: font.regular, color: c.mute, paddingVertical: 12 },
});
