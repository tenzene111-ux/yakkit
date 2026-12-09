import { Post } from '@/data/seed';
import { Scene } from './Scene';
import { VideoClip } from './VideoClip';

export function Media({ post, active = true }: { post: Post; active?: boolean }) {
  return post.videoUri ? <VideoClip uri={post.videoUri} active={active} /> : <Scene kind={post.scene} active={active} />;
}
