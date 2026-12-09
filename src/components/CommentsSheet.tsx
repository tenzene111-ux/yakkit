import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { allPosts, useApp } from '@/store';
import { c, fmt, font } from '@/theme';
import { Avatar, useWho } from './Avatar';
import { Icon } from './Icon';
import { Sheet } from './Sheet';

function Row({ by, text }: { by: string; text: string }) {
  const u = useWho(by);
  return (
    <View style={s.row}>
      <Avatar id={by} size={36} />
      <View style={{ flex: 1 }}><Text style={s.name}>{u.name}</Text><Text style={s.text}>{text}</Text></View>
    </View>
  );
}

export function CommentsSheet({ postId, onClose }: { postId: string | null; onClose: () => void }) {
  const myPosts = useApp((s) => s.myPosts);
  const extra = useApp((s) => (postId ? s.extraComments[postId] : undefined));
  const [text, setText] = useState('');
  const post = allPosts(myPosts).find((p) => p.id === postId);
  const list = post ? [...post.comments, ...(extra ?? [])] : [];
  const send = () => { const t = text.trim(); if (!t || !postId) return; useApp.getState().addComment(postId, t); setText(''); };
  return (
    <Sheet open={!!post} onClose={onClose} title={`${fmt(list.length)} comments`}
      footer={
        <View style={s.foot}>
          <TextInput value={text} onChangeText={setText} onSubmitEditing={send} placeholder="Add a comment…" placeholderTextColor={c.mute} style={s.input} maxLength={150} returnKeyType="send" accessibilityLabel="Comment" />
          <Pressable onPress={send} style={s.send} accessibilityLabel="Send comment"><Icon name="send" color="#fff" size={20} /></Pressable>
        </View>
      }>
      {list.length ? <FlatList data={list} keyExtractor={(_, i) => String(i)} renderItem={({ item }) => <Row {...item} />} style={{ maxHeight: 360 }} />
        : <Text style={s.empty}>No comments yet. Start the conversation.</Text>}
    </Sheet>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, paddingVertical: 8 },
  name: { fontFamily: font.medium, fontSize: 13, color: c.mute },
  text: { fontFamily: font.regular, fontSize: 15, color: c.ink },
  empty: { fontFamily: font.regular, color: c.mute, paddingVertical: 24, textAlign: 'center' },
  foot: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line, marginTop: 6 },
  input: { flex: 1, height: 46, borderRadius: 23, backgroundColor: c.paper, borderWidth: 1, borderColor: c.line, paddingHorizontal: 16, fontSize: 16, fontFamily: font.regular, color: c.ink },
  send: { width: 46, height: 46, borderRadius: 23, backgroundColor: c.coral, alignItems: 'center', justifyContent: 'center' },
});
