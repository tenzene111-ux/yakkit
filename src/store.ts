import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { creators, Post, SceneKind, seedPosts } from './data/seed';

// App state. Today it lives on the device; the backend (Supabase) replaces these actions later.
export type Me = { name: string; handle: string; bio: string };

type State = {
  me: Me;
  coins: number;
  liked: Record<string, boolean>;
  following: Record<string, boolean>;
  extraComments: Record<string, { by: string; text: string }[]>;
  myPosts: Post[];
  toggleLike: (id: string) => void;
  like: (id: string) => void;
  toggleFollow: (id: string) => void;
  addComment: (postId: string, text: string) => void;
  addPost: (p: { caption: string; tags: string[]; scene: SceneKind; videoUri?: string }) => void;
  updateMe: (m: Me) => void;
  spend: (n: number) => boolean;
  topUp: (n: number) => void;
  reset: () => void;
};

const initial = {
  me: { name: 'You', handle: 'you', bio: 'New on YAKKIT. Say hi!' },
  coins: 500,
  liked: {},
  following: { ama: true },
  extraComments: {},
  myPosts: [] as Post[],
};

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      toggleLike: (id) => set((s) => ({ liked: { ...s.liked, [id]: !s.liked[id] } })),
      like: (id) => set((s) => ({ liked: { ...s.liked, [id]: true } })),
      toggleFollow: (id) => set((s) => ({ following: { ...s.following, [id]: !s.following[id] } })),
      addComment: (postId, text) =>
        set((s) => ({ extraComments: { ...s.extraComments, [postId]: [...(s.extraComments[postId] ?? []), { by: 'me', text }] } })),
      addPost: ({ caption, tags, scene, videoUri }) =>
        set((s) => ({
          myPosts: [{ id: 'm' + Date.now(), by: 'me', caption, tags, scene, videoUri, song: 'Original sound · ' + s.me.name, likes: 0, comments: [], createdAt: Date.now() }, ...s.myPosts],
        })),
      updateMe: (me) => set({ me }),
      spend: (n) => {
        if (get().coins < n) return false;
        set((s) => ({ coins: s.coins - n }));
        return true;
      },
      topUp: (n) => set((s) => ({ coins: s.coins + n })),
      reset: () => set(initial),
    }),
    {
      name: 'yakkit-v1',
      storage: createJSONStorage(() => AsyncStorage),
      // Web blob: URLs die with the tab, so don't keep them.
      partialize: (s) => ({ ...s, myPosts: s.myPosts.map((p) => (p.videoUri?.startsWith('blob:') ? { ...p, videoUri: undefined } : p)) }),
    }
  )
);

export const allPosts = (mine: Post[]) => [...mine, ...seedPosts];
export const likeCount = (p: Post, liked: Record<string, boolean>) => p.likes + (liked[p.id] ? 1 : 0);
export const followerCount = (id: string, following: Record<string, boolean>) => creators[id].followers + (following[id] ? 1 : 0);
