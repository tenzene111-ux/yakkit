import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { creators } from '@/data/seed';
import { useApp } from '@/store';
import { c, fmt, font } from '@/theme';
import { Avatar } from '../Avatar';
import { Icon } from '../Icon';

export function TopBar({ hostId, title, viewers, onMore, onFollow }: { hostId: string; title: string; viewers: number; onMore?: () => void; onFollow?: (now: boolean) => void }) {
  const insets = useSafeAreaInsets();
  const followed = useApp((s) => !!s.following[hostId]);
  const host = creators[hostId];
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/live'));
  return (
    <View style={[t.top, { paddingTop: insets.top + 10 }]}>
      <Pressable onPress={() => router.push(`/user/${hostId}`)} style={t.host} accessibilityLabel={`Open ${host.name}'s profile`}>
        <Avatar id={hostId} size={36} />
        <View style={{ flexShrink: 1 }}>
          <Text style={t.hostN} numberOfLines={1}>{host.name}</Text>
          <Text style={t.hostT} numberOfLines={1}>{title}</Text>
        </View>
        <Pressable onPress={() => { useApp.getState().toggleFollow(hostId); onFollow?.(!followed); }} style={[t.follow, followed && { backgroundColor: '#FFFFFF2E' }]} accessibilityRole="button">
          <Text style={t.followT}>{followed ? 'Following' : 'Follow'}</Text>
        </Pressable>
      </Pressable>
      <View style={t.vw}><Icon name="eye" size={14} /><Text style={t.vwT}>{fmt(viewers)}</Text></View>
      {onMore && <Pressable onPress={onMore} style={t.close} accessibilityLabel="Report or block"><Icon name="more" /></Pressable>}
      <Pressable onPress={leave} style={t.close} accessibilityLabel="Leave room"><Icon name="x" /></Pressable>
    </View>
  );
}

const t = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, zIndex: 5 },
  host: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#00000080', borderRadius: 999, padding: 4 },
  hostN: { fontFamily: font.bold, color: '#fff', fontSize: 14 },
  hostT: { fontFamily: font.regular, color: c.creamMute, fontSize: 12 },
  follow: { marginLeft: 'auto', backgroundColor: c.coral, borderRadius: 999, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center' },
  followT: { fontFamily: font.bold, color: '#fff', fontSize: 13 },
  vw: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#00000080', borderRadius: 999, paddingHorizontal: 10, minHeight: 32 },
  vwT: { fontFamily: font.medium, color: '#fff', fontSize: 13 },
  close: { width: 38, height: 44, alignItems: 'center', justifyContent: 'center' },
});
