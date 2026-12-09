import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { ProfileView } from '@/components/ProfileView';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Coin } from '@/components/Icon';
import { allPosts, likeCount, useApp } from '@/store';
import { c, fmt, font } from '@/theme';

function EditSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const me = useApp((s) => s.me);
  const [f, setF] = useState(me);
  return (
    <Sheet open={open} onClose={onClose} title="Edit profile">
      {([['name', 'Name', 30], ['handle', 'Username', 24], ['bio', 'Bio', 80]] as const).map(([k, label, max]) => (
        <View key={k} style={{ marginBottom: 12 }}>
          <Text style={s.label}>{label}</Text>
          <TextInput value={f[k]} onChangeText={(v) => setF({ ...f, [k]: v })} maxLength={max} style={s.input} multiline={k === 'bio'} accessibilityLabel={label} autoCapitalize={k === 'handle' ? 'none' : 'sentences'} />
        </View>
      ))}
      <Button label="Save" onPress={() => {
        useApp.getState().updateMe({ name: f.name.trim() || 'You', handle: (f.handle.trim() || 'you').replace(/[^\w.]/g, ''), bio: f.bio.trim() });
        onClose(); toast('Profile saved');
      }} style={{ marginTop: 4 }} />
    </Sheet>
  );
}

export default function Me() {
  const myPosts = useApp((s) => s.myPosts);
  const liked = useApp((s) => s.liked);
  const following = useApp((s) => s.following);
  const coins = useApp((s) => s.coins);
  const [edit, setEdit] = useState(false);
  const likedPosts = allPosts(myPosts).filter((p) => liked[p.id]);
  return (
    <>
      <ProfileView
        id="me"
        stats={[['Following', Object.values(following).filter(Boolean).length], ['Followers', 0], ['Likes', myPosts.reduce((a, p) => a + likeCount(p, liked), 0)]]}
        actions={<>
          <Button label="Edit profile" kind="soft" onPress={() => setEdit(true)} />
          <View style={s.wallet}><Coin size={18} /><Text style={s.walletT}>{fmt(coins)}</Text></View>
        </>}
        tabs={[{ key: 'posts', label: 'Posts', posts: myPosts }, { key: 'liked', label: 'Liked', posts: likedPosts }]}
      />
      <EditSheet key={String(edit)} open={edit} onClose={() => setEdit(false)} />
    </>
  );
}

const s = StyleSheet.create({
  label: { fontFamily: font.medium, color: c.mute, fontSize: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: c.line, backgroundColor: c.paper, borderRadius: 14, padding: 12, fontSize: 16, fontFamily: font.regular, color: c.ink },
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.ink, borderRadius: 999, paddingHorizontal: 16, minHeight: 46 },
  walletT: { fontFamily: font.bold, color: c.sun, fontSize: 16 },
});
