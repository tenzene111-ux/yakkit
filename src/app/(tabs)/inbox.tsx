import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { Seg, u } from '@/components/ui';
import { creators } from '@/data/seed';
import { useApp } from '@/store';
import { ago, c, font } from '@/theme';


export default function Inbox() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'messages' | 'activity'>('messages');
  const chats = useApp((s) => s.chats);
  const readAt = useApp((s) => s.readAt);
  const blocked = useApp((s) => s.blocked);
  const notes = useApp((s) => s.notifications);
  const following = useApp((s) => s.following);
  const threads = Object.entries(chats).filter(([id, m]) => m.length && creators[id] && !blocked[id]).sort((a, b) => b[1][b[1].length - 1].t - a[1][a[1].length - 1].t);
  const suggestions = Object.keys(following).filter((id) => following[id] && creators[id] && !chats[id]?.length);

  return (
    <View style={{ flex: 1, backgroundColor: c.paper, paddingTop: insets.top + 12 }}>
      <View style={{ paddingHorizontal: 16 }}>
        <Text style={s.h1}>Inbox</Text>
        <Seg items={[{ key: 'messages', label: 'Messages' }, { key: 'activity', label: 'Activity' }]} value={tab} onChange={setTab} />
      </View>
      {tab === 'messages' ? (
        <FlatList
          data={threads}
          keyExtractor={([id]) => id}
          contentContainerStyle={{ padding: 16, gap: 4 }}
          ListHeaderComponent={suggestions.length ? (
            <View style={{ marginBottom: 12 }}>
              <Text style={u.small}>Start a chat with people you follow</Text>
              <View style={{ flexDirection: 'row', gap: 14, marginTop: 10 }}>
                {suggestions.slice(0, 5).map((id) => (
                  <Pressable key={id} onPress={() => router.push(`/chat/${id}`)} style={{ alignItems: 'center', width: 60 }} accessibilityLabel={`Message ${creators[id].name}`}>
                    <Avatar id={id} size={52} /><Text style={s.sugT} numberOfLines={1}>{creators[id].name.split(' ')[0]}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : undefined}
          ListEmptyComponent={<Text style={s.empty}>No messages yet.</Text>}
          renderItem={({ item: [id, msgs] }) => {
            const last = msgs[msgs.length - 1];
            const unread = last.from !== 'me' && last.t > (readAt[id] ?? 0);
            return (
              <Pressable onPress={() => router.push(`/chat/${id}`)} style={({ pressed }) => [s.thread, pressed && { backgroundColor: '#0000000A' }]}>
                <Avatar id={id} size={52} />
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{creators[id].name}</Text>
                  <Text style={[s.last, unread && { color: c.ink, fontFamily: font.medium }]} numberOfLines={1}>{last.from === 'me' ? 'You: ' : ''}{last.text}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Text style={s.time}>{ago(last.t)}</Text>
                  {unread && <View style={s.dot} />}
                </View>
              </Pressable>
            );
          }}
        />
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(n) => n.id}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item: n }) => (
            <View style={s.note}>
              <View style={s.noteIcon}><Icon name={n.icon} size={20} color={c.coral} /></View>
              <Text style={s.noteT}>{n.text}</Text>
              <Text style={s.time}>{ago(n.t)}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: font.black, fontSize: 34, color: c.ink, letterSpacing: -0.6, marginBottom: 12 },
  thread: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 18 },
  name: { fontFamily: font.bold, fontSize: 16, color: c.ink },
  last: { fontFamily: font.regular, fontSize: 14, color: c.mute },
  time: { fontFamily: font.regular, fontSize: 12, color: c.mute },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.coral },
  sugT: { fontFamily: font.medium, fontSize: 12, color: c.ink, marginTop: 4 },
  empty: { fontFamily: font.regular, color: c.mute, textAlign: 'center', padding: 40 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.card, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: c.line },
  noteIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#FFE9E1', alignItems: 'center', justifyContent: 'center' },
  noteT: { flex: 1, fontFamily: font.regular, fontSize: 15, color: c.ink },
});
