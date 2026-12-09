import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Post } from '@/data/seed';
import { likeCount, useApp } from '@/store';
import { c, fmt, font } from '@/theme';
import { Avatar, useWho } from './Avatar';
import { Icon } from './Icon';
import { Media } from './Media';

function Tile({ post, w }: { post: Post; w: number }) {
  const likes = useApp((s) => likeCount(post, s.liked));
  return (
    <Pressable onPress={() => router.push(`/?post=${post.id}`)} style={{ width: w, height: w * 1.33, backgroundColor: '#000', overflow: 'hidden' }} accessibilityLabel="Open clip">
      <Media post={post} active={false} />
      <View style={s.tileN}><Icon name="play" size={12} fill="#fff" color="#fff" /><Text style={s.tileT}>{fmt(likes)}</Text></View>
    </Pressable>
  );
}

export function ProfileView({ id, stats, actions, tabs, back, extra, topRight }: {
  id: string; stats: [string, number][]; actions: ReactNode; tabs: { key: string; label: string; posts: Post[] }[]; back?: boolean; extra?: ReactNode; topRight?: ReactNode;
}) {
  const u = useWho(id);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState(tabs[0].key);
  const cur = tabs.find((t) => t.key === tab) ?? tabs[0];
  const w = (Math.min(width, 440) - 4) / 3;
  const header = (
    <View>
      <LinearGradient colors={id === 'me' ? [c.sun, c.coral] : [u.color, c.coral]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.cover, { paddingTop: insets.top }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {back ? <Pressable onPress={() => router.back()} style={s.back} accessibilityLabel="Back"><Icon name="back" color={c.ink} /></Pressable> : <View />}
          {topRight}
        </View>
      </LinearGradient>
      <View style={s.body}>
        <View style={s.avWrap}><Avatar id={id} size={96} ring={c.paper} /></View>
        <Text style={s.name}>{u.name}</Text>
        <Text style={s.handle}>@{u.handle}</Text>
        <View style={s.stats}>
          {stats.map(([label, n]) => <View key={label} style={s.stat}><Text style={s.statN}>{fmt(n)}</Text><Text style={s.statL}>{label}</Text></View>)}
        </View>
        {!!u.bio && <Text style={s.bio}>{u.bio}</Text>}
        <View style={s.actions}>{actions}</View>
      </View>
      {extra}
      <View style={s.tabs}>
        {tabs.map((t) => (
          <Pressable key={t.key} onPress={() => setTab(t.key)} style={[s.tab, tab === t.key && s.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: tab === t.key }}>
            <Text style={[s.tabT, tab === t.key && { color: c.ink }]}>{t.label} · {t.posts.length}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
  return (
    <FlatList
      style={{ flex: 1, backgroundColor: c.paper }}
      data={cur.posts}
      key={tab}
      numColumns={3}
      keyExtractor={(p) => p.id}
      columnWrapperStyle={{ gap: 2 }}
      contentContainerStyle={{ gap: 2, paddingBottom: 24 }}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={s.empty}>Nothing here yet.</Text>}
      renderItem={({ item }) => <Tile post={item} w={w} />}
    />
  );
}

const s = StyleSheet.create({
  cover: { height: 150 },
  back: { margin: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFFFFFCC', alignItems: 'center', justifyContent: 'center' },
  body: { alignItems: 'center', paddingHorizontal: 20, marginTop: -52 },
  avWrap: { borderRadius: 60 },
  name: { fontFamily: font.black, fontSize: 26, color: c.ink, marginTop: 8, letterSpacing: -0.4 },
  handle: { fontFamily: font.regular, fontSize: 15, color: c.mute },
  stats: { flexDirection: 'row', gap: 10, marginTop: 16 },
  stat: { backgroundColor: c.card, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center', minWidth: 92, borderWidth: 1, borderColor: c.line },
  statN: { fontFamily: font.bold, fontSize: 19, color: c.ink },
  statL: { fontFamily: font.regular, fontSize: 13, color: c.mute },
  bio: { fontFamily: font.regular, fontSize: 15, color: c.ink, textAlign: 'center', marginTop: 14, maxWidth: 300 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 16 },
  tabs: { flexDirection: 'row', marginTop: 20, borderBottomWidth: 1, borderBottomColor: c.line },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: c.coral },
  tabT: { fontFamily: font.bold, fontSize: 15, color: c.mute },
  tileN: { position: 'absolute', left: 6, bottom: 4, flexDirection: 'row', alignItems: 'center', gap: 3 },
  tileT: { fontFamily: font.bold, color: '#fff', fontSize: 12, textShadowColor: '#000', textShadowRadius: 3 },
  empty: { fontFamily: font.regular, color: c.mute, textAlign: 'center', padding: 40 },
});
