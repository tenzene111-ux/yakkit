import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { coinPackages, creators, HOST_SHARE, MIN_WITHDRAW_NU, Post, SceneKind, seedConversations, seedNotifications, seedPosts } from './data/seed';

// App state. Today it lives on the device as a demo; the backend (Supabase + server-side ledger) replaces these actions.
// Money rule from the blueprint: in the real app the server, never the phone, decides coins, gift values and earnings.
export type Me = { name: string; handle: string; bio: string; country: string; birthYear?: number };
export type Ledger = { id: string; t: number; kind: 'purchase' | 'gift_sent' | 'bonus' | 'earning' | 'withdrawal'; coins?: number; nu?: number; note: string };
export type Withdrawal = { id: string; t: number; nu: number; status: 'pending' | 'approved' | 'paid' };
export type HostStatus = 'none' | 'pending' | 'approved';
type Msg = { from: string; text: string; t: number };

type State = {
  hydrated: boolean;
  signedIn: boolean;
  guest: boolean;
  me: Me;
  coins: number;
  earningsNu: number;
  ledger: Ledger[];
  withdrawals: Withdrawal[];
  host: { status: HostStatus; realName?: string; agency?: string; appliedAt?: number; liveMinutes: number };
  agency: { status: 'none' | 'pending' | 'approved'; name?: string };
  liked: Record<string, boolean>;
  following: Record<string, boolean>;
  blocked: Record<string, boolean>;
  extraComments: Record<string, { by: string; text: string }[]>;
  myPosts: Post[];
  chats: Record<string, Msg[]>;
  readAt: Record<string, number>;
  notifications: { id: string; icon: string; text: string; t: number }[];

  signIn: (p: { guest?: boolean; me?: Partial<Me> }) => void;
  signOut: () => void;
  toggleLike: (id: string) => void;
  like: (id: string) => void;
  toggleFollow: (id: string) => void;
  toggleBlock: (id: string) => void;
  addComment: (postId: string, text: string) => void;
  addPost: (p: { caption: string; tags: string[]; scene: SceneKind; videoUri?: string }) => void;
  updateMe: (m: Partial<Me>) => void;
  buyPackage: (id: string) => void;
  sendGift: (giftName: string, cost: number, to: string) => boolean;
  receiveGiftAsHost: (coins: number, from: string) => void;
  requestWithdrawal: (nu: number) => string | null;
  applyHost: (realName: string, agency?: string) => void;
  approveHostDemo: () => void;
  addLiveMinutes: (m: number) => void;
  applyAgency: (name: string) => void;
  sendMessage: (to: string, text: string, from?: string) => void;
  markRead: (id: string) => void;
  reset: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const initial = {
  signedIn: false,
  guest: false,
  me: { name: 'You', handle: 'you', bio: 'New on YAKKIT. Say hi!', country: 'BT' } as Me,
  coins: 500,
  earningsNu: 0,
  ledger: [{ id: 'welcome', t: Date.UTC(2026, 11, 8), kind: 'bonus', coins: 500, note: 'Welcome bonus' }] as Ledger[],
  withdrawals: [] as Withdrawal[],
  host: { status: 'none' as HostStatus, liveMinutes: 0 },
  agency: { status: 'none' as const },
  liked: {},
  following: { ama: true, pema: true } as Record<string, boolean>,
  blocked: {},
  extraComments: {},
  myPosts: [] as Post[],
  chats: seedConversations,
  readAt: {},
  notifications: seedNotifications,
};

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      hydrated: false,
      signIn: ({ guest, me }) => set((s) => ({ signedIn: true, guest: !!guest, me: { ...s.me, ...me } })),
      signOut: () => set({ signedIn: false, guest: false }),
      toggleLike: (id) => set((s) => ({ liked: { ...s.liked, [id]: !s.liked[id] } })),
      like: (id) => set((s) => ({ liked: { ...s.liked, [id]: true } })),
      toggleFollow: (id) => set((s) => ({ following: { ...s.following, [id]: !s.following[id] } })),
      toggleBlock: (id) => set((s) => ({ blocked: { ...s.blocked, [id]: !s.blocked[id] }, following: { ...s.following, [id]: false } })),
      addComment: (postId, text) =>
        set((s) => ({ extraComments: { ...s.extraComments, [postId]: [...(s.extraComments[postId] ?? []), { by: 'me', text }] } })),
      addPost: ({ caption, tags, scene, videoUri }) =>
        set((s) => ({ myPosts: [{ id: 'm' + Date.now(), by: 'me', caption, tags, scene, videoUri, song: 'Original sound · ' + s.me.name, likes: 0, comments: [], createdAt: Date.now() }, ...s.myPosts] })),
      updateMe: (m) => set((s) => ({ me: { ...s.me, ...m } })),
      buyPackage: (id) => {
        const p = coinPackages.find((x) => x.id === id); if (!p) return;
        const coins = p.coins + p.bonus;
        set((s) => ({ coins: s.coins + coins, ledger: [{ id: uid(), t: Date.now(), kind: 'purchase', coins, nu: p.nu, note: `Bought ${p.coins} coins${p.bonus ? ` + ${p.bonus} bonus` : ''} (demo)` }, ...s.ledger] }));
      },
      sendGift: (giftName, cost, to) => {
        if (get().coins < cost) return false;
        set((s) => ({ coins: s.coins - cost, ledger: [{ id: uid(), t: Date.now(), kind: 'gift_sent', coins: -cost, note: `${giftName} to ${creators[to]?.name ?? to}` }, ...s.ledger] }));
        return true;
      },
      receiveGiftAsHost: (coins, from) => {
        const nu = Math.round(coins * HOST_SHARE * 100) / 100;
        set((s) => ({ earningsNu: s.earningsNu + nu, ledger: [{ id: uid(), t: Date.now(), kind: 'earning', nu, note: `Gift from ${from} (${coins} coins × ${HOST_SHARE * 100}%)` }, ...s.ledger] }));
      },
      requestWithdrawal: (nu) => {
        const s = get();
        if (s.host.status !== 'approved') return 'Only approved hosts can withdraw.';
        if (nu < MIN_WITHDRAW_NU) return `The minimum withdrawal is Nu ${MIN_WITHDRAW_NU.toLocaleString('en-US')}.`;
        if (nu > s.earningsNu) return 'That is more than your available earnings.';
        set({ earningsNu: s.earningsNu - nu, withdrawals: [{ id: uid(), t: Date.now(), nu, status: 'pending' }, ...s.withdrawals], ledger: [{ id: uid(), t: Date.now(), kind: 'withdrawal', nu: -nu, note: 'Withdrawal requested (under review)' }, ...s.ledger] });
        return null;
      },
      applyHost: (realName, agency) => set((s) => ({ host: { ...s.host, status: 'pending', realName, agency, appliedAt: Date.now() } })),
      approveHostDemo: () => set((s) => ({ host: { ...s.host, status: 'approved' } })),
      addLiveMinutes: (m) => set((s) => ({ host: { ...s.host, liveMinutes: s.host.liveMinutes + m } })),
      applyAgency: (name) => set({ agency: { status: 'pending', name } }),
      sendMessage: (to, text, from = 'me') => set((s) => ({ chats: { ...s.chats, [to]: [...(s.chats[to] ?? []), { from, text, t: Date.now() }] } })),
      markRead: (id) => set((s) => ({ readAt: { ...s.readAt, [id]: Date.now() } })),
      reset: () => set({ ...initial }),
    }),
    {
      name: 'yakkit-v2',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated, ...s }) => ({ ...s, myPosts: s.myPosts.map((p) => (p.videoUri?.startsWith('blob:') ? { ...p, videoUri: undefined } : p)) }),
      onRehydrateStorage: () => () => useApp.setState({ hydrated: true }),
    }
  )
);

export const allPosts = (mine: Post[]) => [...mine, ...seedPosts];
export const likeCount = (p: Post, liked: Record<string, boolean>) => p.likes + (liked[p.id] ? 1 : 0);
export const followerCount = (id: string, following: Record<string, boolean>) => creators[id].followers + (following[id] ? 1 : 0);
export const nu = (n: number) => 'Nu ' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
export const unreadCount = (chats: State['chats'], readAt: State['readAt']) =>
  Object.entries(chats).filter(([id, m]) => m.length && m[m.length - 1].from !== 'me' && m[m.length - 1].t > (readAt[id] ?? 0)).length;
