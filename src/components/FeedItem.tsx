import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, GestureResponderEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Post } from '@/data/seed';
import { likeCount, useApp } from '@/store';
import { c, fmt, font, nativeDriver } from '@/theme';
import { Avatar, useWho } from './Avatar';
import { Icon } from './Icon';
import { Media } from './Media';
import { tap as haptic } from './fx';

function Burst({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  Animated.timing(v, { toValue: 1, duration: 800, useNativeDriver: nativeDriver }).start(onDone);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - 50, top: y - 50, opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0.3, 1.2, 1] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -60] }) }] }}>
      <Icon name="heart" size={100} color={c.coral} fill={c.coral} />
    </Animated.View>
  );
}

function Disc({ color, active }: { color: string; active: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) { v.stopAnimation(); return; }
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 4000, easing: Easing.linear, useNativeDriver: nativeDriver }), { iterations: -1, resetBeforeIteration: true });
    a.start(); return () => a.stop();
  }, [active, v]);
  return (
    <Animated.View style={[s.disc, { transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
      <View style={[s.discIn, { backgroundColor: color }]} />
    </Animated.View>
  );
}

function LikeIcon({ liked }: { liked: boolean }) {
  const v = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    v.setValue(liked ? 0.6 : 0.9);
    Animated.spring(v, { toValue: 1, useNativeDriver: nativeDriver, speed: 20, bounciness: 18 }).start();
  }, [liked, v]);
  return <Animated.View style={{ transform: [{ scale: v }] }}><Icon name="heart" size={36} color={liked ? c.coral : '#fff'} fill={liked ? c.coral : 'none'} /></Animated.View>;
}

export const FeedItem = memo(function FeedItem({ post, height, active, onComments }: { post: Post; height: number; active: boolean; onComments: (id: string) => void }) {
  const u = useWho(post.by);
  const liked = useApp((s) => !!s.liked[post.id]);
  const likes = useApp((s) => likeCount(post, s.liked));
  const nComments = useApp((s) => post.comments.length + (s.extraComments[post.id]?.length ?? 0));
  const followed = useApp((s) => !!s.following[post.by]);
  const { toggleLike, like, toggleFollow } = useApp.getState();
  const last = useRef(0);
  const [bursts, setBursts] = useState<{ k: number; x: number; y: number }[]>([]);

  const tap = (e: GestureResponderEvent) => {
    const now = Date.now();
    if (now - last.current < 320) {
      like(post.id);
      haptic('medium');
      const { locationX: x, locationY: y } = e.nativeEvent;
      setBursts((b) => [...b, { k: now, x, y }]);
      last.current = 0;
    } else last.current = now;
  };
  const openProfile = () => router.push(post.by === 'me' ? '/me' : `/user/${post.by}`);

  return (
    <View style={{ height, backgroundColor: '#000' }}>
      <Pressable style={StyleSheet.absoluteFill} onPress={tap} accessibilityLabel="Double-tap to like">
        <Media post={post} active={active} />
      </Pressable>
      {bursts.map((b) => <Burst key={b.k} x={b.x} y={b.y} onDone={() => setBursts((all) => all.filter((z) => z.k !== b.k))} />)}
      <LinearGradient pointerEvents="none" colors={['transparent', '#000000CC']} style={s.shade} />
      <View style={s.meta} pointerEvents="box-none">
        <Pressable onPress={openProfile}><Text style={s.handle}>@{u.handle}</Text></Pressable>
        <Text style={s.caption}>{post.caption} {post.tags.map((t) => <Text key={t} style={s.tag}>#{t} </Text>)}</Text>
        <View style={s.song}><Icon name="note" size={15} color={c.creamMute} /><Text style={s.songT} numberOfLines={1}>{post.song}</Text></View>
      </View>
      <View style={s.rail}>
        <Pressable onPress={openProfile} accessibilityLabel={`Open ${u.name}'s profile`} style={{ marginBottom: 6 }}>
          <Avatar id={post.by} size={50} ring="#fff" />
          {post.by !== 'me' && !followed && (
            <Pressable onPress={() => toggleFollow(post.by)} style={s.fol} accessibilityLabel={`Follow ${u.name}`}>
              <Icon name="plus" size={14} color="#fff" width={3} />
            </Pressable>
          )}
        </Pressable>
        <Pressable onPress={() => { haptic(); toggleLike(post.id); }} style={s.act} accessibilityLabel={liked ? 'Unlike' : 'Like'}>
          <LikeIcon liked={liked} />
          <Text style={s.n}>{fmt(likes)}</Text>
        </Pressable>
        <Pressable onPress={() => onComments(post.id)} style={s.act} accessibilityLabel="Comments">
          <Icon name="chat" size={34} />
          <Text style={s.n}>{fmt(nComments)}</Text>
        </Pressable>
        <Pressable onPress={() => onComments('share:' + post.id)} style={s.act} accessibilityLabel="Share">
          <Icon name="share" size={34} />
          <Text style={s.n}>Share</Text>
        </Pressable>
        <Disc color={u.color} active={active} />
      </View>
    </View>
  );
});

const shadow = { textShadowColor: '#0009', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } };
const s = StyleSheet.create({
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  meta: { position: 'absolute', left: 16, right: 86, bottom: 18 },
  handle: { fontFamily: font.bold, fontSize: 17, color: '#fff', ...shadow },
  caption: { fontFamily: font.regular, fontSize: 15, color: '#fff', marginTop: 4, marginBottom: 8, lineHeight: 20, ...shadow },
  tag: { fontFamily: font.medium, color: c.sun },
  song: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  songT: { fontFamily: font.regular, color: c.creamMute, fontSize: 14, flexShrink: 1 },
  rail: { position: 'absolute', right: 10, bottom: 22, alignItems: 'center', gap: 14 },
  fol: { position: 'absolute', bottom: -10, alignSelf: 'center', width: 24, height: 24, borderRadius: 12, backgroundColor: c.coral, alignItems: 'center', justifyContent: 'center' },
  act: { alignItems: 'center', minWidth: 48, minHeight: 48 },
  disc: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#1B1210', borderWidth: 8, borderColor: '#2B2320', alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  discIn: { width: 16, height: 16, borderRadius: 8 },
  n: { fontFamily: font.medium, color: '#fff', fontSize: 13, ...shadow },
});
