import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { Icon } from '@/components/Icon';
import { ReportSheet } from '@/components/ReportSheet';
import { c } from '@/theme';
import { Button } from '@/components/Button';
import { ProfileView } from '@/components/ProfileView';
import { toast } from '@/components/Toast';
import { creators, liveRooms } from '@/data/seed';
import { allPosts, followerCount, likeCount, useApp } from '@/store';

export default function UserProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const following = useApp((s) => s.following);
  const liked = useApp((s) => s.liked);
  const myPosts = useApp((s) => s.myPosts);
  const [menu, setMenu] = useState(false);
  const blocked = useApp((s) => (id ? !!s.blocked[id] : false));
  const u = id ? creators[id] : undefined;
  if (!u) return <Redirect href="/" />;
  const posts = allPosts(myPosts).filter((p) => p.by === u.id);
  const onAir = liveRooms.find((l) => l.by === u.id);
  const isF = !!following[u.id];
  return (
    <>
    <ProfileView
      id={u.id}
      back
      topRight={<Pressable onPress={() => setMenu(true)} style={{ margin: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFFFFFCC', alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Report or block"><Icon name="more" color={c.ink} /></Pressable>}
      stats={[['Following', u.following], ['Followers', followerCount(u.id, following)], ['Likes', posts.reduce((a, p) => a + likeCount(p, liked), 0)]]}
      actions={<>
        <Button label={isF ? 'Following' : 'Follow'} kind={isF ? 'soft' : 'primary'} onPress={() => { useApp.getState().toggleFollow(u.id); toast(isF ? 'Unfollowed' : `Following ${u.name}`); }} style={{ minWidth: 130 }} />
        {blocked ? <Button label="Blocked" kind="soft" onPress={() => setMenu(true)} /> : <Button label="Message" kind="soft" onPress={() => router.push(`/chat/${u.id}`)} />}
        {onAir && <Button label="Live" kind="dark" onPress={() => router.push(`/live/${onAir.id}`)} />}
      </>}
      tabs={[{ key: 'videos', label: 'Videos', posts }]}
    />
    <ReportSheet userId={u.id} open={menu} onClose={() => setMenu(false)} />
    </>
  );
}
