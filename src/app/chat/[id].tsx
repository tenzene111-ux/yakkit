import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { ReportSheet } from '@/components/ReportSheet';
import { Header } from '@/components/ui';
import { creators } from '@/data/seed';
import { useApp } from '@/store';
import { c, font } from '@/theme';

const replies = ['Haha yes!', 'Thanks for watching 💛', 'Join my live later?', 'See you in the room tonight', 'Kuzuzangpo!', 'That means a lot, thank you'];

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const msgs = useApp((s) => (id ? s.chats[id] ?? [] : []));
  const blocked = useApp((s) => (id ? !!s.blocked[id] : false));
  const [text, setText] = useState('');
  const [menu, setMenu] = useState(false);
  const list = useRef<FlatList>(null);
  useEffect(() => { if (id) useApp.getState().markRead(id); }, [id, msgs.length]);
  if (!id || !creators[id]) return <Redirect href="/inbox" />;
  const u = creators[id];
  const send = () => {
    const t = text.trim(); if (!t || blocked) return;
    useApp.getState().sendMessage(id, t); setText('');
    setTimeout(() => useApp.getState().sendMessage(id, replies[Math.floor(Math.random() * replies.length)], id), 1400);
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.paper }}>
      <Header title={u.name} right={<Pressable onPress={() => setMenu(true)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="More options"><Icon name="more" color={c.ink} /></Pressable>} />
      <FlatList
        ref={list}
        data={msgs}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: 16, gap: 8, flexGrow: 1, justifyContent: 'flex-end' }}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        renderItem={({ item: m }) => (
          <View style={[s.rowM, m.from === 'me' && { justifyContent: 'flex-end' }]}>
            {m.from !== 'me' && <Avatar id={id} size={30} />}
            <View style={[s.bubble, m.from === 'me' ? s.mine : s.theirs]}><Text style={[s.t, m.from === 'me' && { color: '#fff' }]}>{m.text}</Text></View>
          </View>
        )}
      />
      {blocked ? <Text style={s.blocked}>You blocked {u.name}. Unblock from the menu to send messages.</Text> : (
        <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <TextInput value={text} onChangeText={setText} onSubmitEditing={send} placeholder="Message…" placeholderTextColor={c.mute} style={s.input} maxLength={500} accessibilityLabel="Message" returnKeyType="send" />
          <Pressable onPress={send} style={s.send} accessibilityLabel="Send"><Icon name="send" size={20} /></Pressable>
        </View>
      )}
      <ReportSheet userId={id} open={menu} onClose={() => setMenu(false)} />
    </KeyboardAvoidingView>
  );
}
const s = StyleSheet.create({
  rowM: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  bubble: { maxWidth: '78%', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  mine: { backgroundColor: c.coral, borderBottomRightRadius: 6 },
  theirs: { backgroundColor: c.card, borderWidth: 1, borderColor: c.line, borderBottomLeftRadius: 6 },
  t: { fontFamily: font.regular, fontSize: 15, color: c.ink, lineHeight: 20 },
  bar: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.paper },
  input: { flex: 1, minHeight: 46, borderRadius: 23, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, paddingHorizontal: 16, fontSize: 16, fontFamily: font.regular, color: c.ink },
  send: { width: 46, height: 46, borderRadius: 23, backgroundColor: c.coral, alignItems: 'center', justifyContent: 'center' },
  blocked: { fontFamily: font.regular, color: c.mute, textAlign: 'center', padding: 20 },
});
