import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { CommentsSheet } from '@/components/CommentsSheet';
import { FeedItem } from '@/components/FeedItem';
import { Logo } from '@/components/Icon';
import { toast } from '@/components/Toast';
import { Post } from '@/data/seed';
import { allPosts, useApp } from '@/store';
import { c, font } from '@/theme';

export default function Feed() {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const myPosts = useApp((s) => s.myPosts);
  const following = useApp((s) => s.following);
  const blocked = useApp((s) => s.blocked);
  const [mode, setMode] = useState<'following' | 'foryou'>('foryou');
  const [h, setH] = useState(0);
  const [active, setActive] = useState(0);
  const [sheet, setSheet] = useState<string | null>(null);
  const data = useMemo(() => allPosts(myPosts).filter((p) => !blocked[p.by] && (mode !== 'following' || following[p.by])), [mode, myPosts, following, blocked]);

  const { post: target } = useLocalSearchParams<{ post?: string }>();
  const listRef = useRef<FlatList<Post>>(null);
  useEffect(() => {
    if (!target || !h) return;
    setMode('foryou');
    const i = allPosts(myPosts).findIndex((p) => p.id === target);
    if (i >= 0) requestAnimationFrame(() => { listRef.current?.scrollToIndex({ index: i, animated: false }); setActive(i); });
  }, [target, h, myPosts]);

  const onViewable = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const v = viewableItems[0]; if (v?.index != null) setActive(v.index);
  }).current;

  const onComments = useCallback((id: string) => {
    if (id.startsWith('share:')) {
      const link = `https://yakkit.app/v/${id.slice(6)}`;
      Clipboard.setStringAsync(link).then(() => toast('Link copied'), () => toast(link));
    } else setSheet(id);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }} onLayout={(e) => setH(e.nativeEvent.layout.height)}>
      {h > 0 && (data.length ? (
        <FlatList
          ref={listRef}
          data={data}
          keyExtractor={(p: Post) => p.id}
          renderItem={({ item, index }) => <FeedItem post={item} height={h} active={focused && index === active} onComments={onComments} />}
          pagingEnabled
          snapToInterval={h}
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, i) => ({ length: h, offset: h * i, index: i })}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
          windowSize={3}
        />
      ) : (
        <View style={s.empty}>
          <Text style={s.emptyT}>No clips yet from people you follow.</Text>
          <Button label="Explore For you" onPress={() => setMode('foryou')} />
        </View>
      ))}
      <View style={[s.top, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
        <View style={s.logo}><Logo size={28} /><Text style={s.logoT}>YAKKIT</Text></View>
        <View style={s.seg}>
          {(['following', 'foryou'] as const).map((m) => (
            <Pressable key={m} onPress={() => { setMode(m); setActive(0); }} style={s.segB} accessibilityRole="tab" accessibilityState={{ selected: mode === m }}>
              <Text style={[s.segT, mode === m && { color: '#fff' }]}>{m === 'foryou' ? 'For you' : 'Following'}</Text>
              <View style={[s.under, mode === m && { backgroundColor: c.coral }]} />
            </Pressable>
          ))}
        </View>
      </View>
      <CommentsSheet postId={sheet} onClose={() => setSheet(null)} />
    </View>
  );
}

const s = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logoT: { fontFamily: font.black, fontSize: 21, color: '#fff', letterSpacing: -0.4 },
  seg: { flexDirection: 'row', gap: 16 },
  segB: { alignItems: 'center', paddingVertical: 6 },
  segT: { fontFamily: font.bold, fontSize: 16, color: '#ffffffB3' },
  under: { width: 22, height: 3, borderRadius: 2, marginTop: 4, backgroundColor: 'transparent' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  emptyT: { fontFamily: font.regular, color: c.creamMute, fontSize: 16, textAlign: 'center' },
});
