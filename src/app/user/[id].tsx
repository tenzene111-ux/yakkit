import { Redirect, router, useLocalSearchParams } from 'expo-router';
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
  const u = id ? creators[id] : undefined;
  if (!u) return <Redirect href="/" />;
  const posts = allPosts(myPosts).filter((p) => p.by === u.id);
  const onAir = liveRooms.find((l) => l.by === u.id);
  const isF = !!following[u.id];
  return (
    <ProfileView
      id={u.id}
      back
      stats={[['Following', u.following], ['Followers', followerCount(u.id, following)], ['Likes', posts.reduce((a, p) => a + likeCount(p, liked), 0)]]}
      actions={<>
        <Button label={isF ? 'Following' : 'Follow'} kind={isF ? 'soft' : 'primary'} onPress={() => { useApp.getState().toggleFollow(u.id); toast(isF ? 'Unfollowed' : `Following ${u.name}`); }} style={{ minWidth: 130 }} />
        {onAir && <Button label="Watch live" kind="dark" onPress={() => router.push(`/live/${onAir.id}`)} />}
      </>}
      tabs={[{ key: 'videos', label: 'Videos', posts }]}
    />
  );
}
