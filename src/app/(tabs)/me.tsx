import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { ProfileView } from '@/components/ProfileView';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Coin } from '@/components/Icon';
import { router } from 'expo-router';
import { Card, Row } from '@/components/ui';
import { nu } from '@/store';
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
  const earnings = useApp((s) => s.earningsNu);
  const host = useApp((s) => s.host.status);
  const agency = useApp((s) => s.agency.status);
  const guest = useApp((s) => s.guest);
  const [settings, setSettings] = useState(false);
  const [edit, setEdit] = useState(false);
  const likedPosts = allPosts(myPosts).filter((p) => liked[p.id]);
  return (
    <>
      <ProfileView
        id="me"
        stats={[['Following', Object.values(following).filter(Boolean).length], ['Followers', 0], ['Likes', myPosts.reduce((a, p) => a + likeCount(p, liked), 0)]]}
        actions={<>
          <Button label="Edit profile" kind="soft" onPress={() => setEdit(true)} />
          <Pressable onPress={() => router.push('/wallet')} style={s.wallet} accessibilityLabel="Open wallet"><Coin size={18} /><Text style={s.walletT}>{fmt(coins)}</Text></Pressable>
        </>}
        tabs={[{ key: 'posts', label: 'Posts', posts: myPosts }, { key: 'liked', label: 'Liked', posts: likedPosts }]}
        extra={
          <View style={{ paddingHorizontal: 16, marginTop: 18 }}>
            {guest && (
              <Card dark style={{ marginBottom: 12 }}>
                <Text style={s.guestT}>You're browsing as a guest</Text>
                <Text style={s.guestS}>Create an account to post, message and save your coins.</Text>
                <Button label="Create account" onPress={() => { useApp.getState().signOut(); router.replace('/welcome'); }} style={{ marginTop: 10 }} />
              </Card>
            )}
            <Card style={{ paddingVertical: 4 }}>
              <Row icon="wallet" label="Wallet" value={`${fmt(coins)} coins${earnings ? ` · ${nu(earnings)}` : ''}`} onPress={() => router.push('/wallet')} />
              <Row icon="star" label="Host Centre" value={host === 'approved' ? 'Verified host' : host === 'pending' ? 'Under review' : 'Apply'} onPress={() => router.push('/host')} />
              <Row icon="users" label="Agency Centre" value={agency === 'pending' ? 'Under review' : undefined} onPress={() => router.push('/agency')} />
              <Row icon="search" label="Discover" onPress={() => router.push('/discover')} />
              <Row icon="settings" label="Settings and privacy" onPress={() => setSettings(true)} />
              <Row icon="help" label="Help and safety" onPress={() => toast('Support: help@yakkit.app (sample address)')} />
            </Card>
          </View>
        }
      />
      <Sheet open={settings} onClose={() => setSettings(false)} title="Settings and privacy">
        <Row icon="globe" label="Language" value="English" onPress={() => toast('Dzongkha and more languages are planned')} />
        <Row icon="shield" label="Blocked accounts" value={String(Object.values(useApp.getState().blocked).filter(Boolean).length)} onPress={() => toast('Unblock people from their profile')} />
        <Row icon="flag" label="Community guidelines" onPress={() => toast('Guidelines page comes with the website')} />
        <Row icon="logout" label="Sign out" onPress={() => { setSettings(false); useApp.getState().signOut(); router.replace('/welcome'); }} />
        <Row icon="x" label="Delete account" danger onPress={() => toast('Account deletion requests go to support once the backend is connected')} />
        <View style={{ height: 8 }} />
      </Sheet>
      <EditSheet key={String(edit)} open={edit} onClose={() => setEdit(false)} />
    </>
  );
}

const s = StyleSheet.create({
  label: { fontFamily: font.medium, color: c.mute, fontSize: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: c.line, backgroundColor: c.paper, borderRadius: 14, padding: 12, fontSize: 16, fontFamily: font.regular, color: c.ink },
  guestT: { fontFamily: font.bold, color: '#fff', fontSize: 17 },
  guestS: { fontFamily: font.regular, color: c.creamMute, fontSize: 14, marginTop: 4 },
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.ink, borderRadius: 999, paddingHorizontal: 16, minHeight: 46 },
  walletT: { fontFamily: font.bold, color: c.sun, fontSize: 16 },
});
