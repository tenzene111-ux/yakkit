// Sample content for the first version. Replace with the backend (see README) later.
export type SceneKind = 'sunset' | 'bounce' | 'waves' | 'city' | 'confetti';

export type Creator = { id: string; name: string; handle: string; bio: string; followers: number; following: number; color: string; country?: string; level?: number };
export type Post = {
  id: string; by: string; caption: string; tags: string[]; song: string;
  likes: number; comments: { by: string; text: string }[];
  scene: SceneKind; videoUri?: string; createdAt: number;
};
export type RoomKind = 'video' | 'audio' | 'pk';
export type LiveRoom = { id: string; by: string; title: string; viewers: number; scene: SceneKind; topic: string; kind?: RoomKind; country?: string; vs?: string };
export type Gift = { id: string; name: string; cost: number; colors: [string, string] };

export const creators: Record<string, Creator> = {
  mira: { id: 'mira', name: 'Mira Okafor', handle: 'miramoves', bio: 'Dance every day. Slow first, then fast.', followers: 48200, following: 312, color: '#FFC53D' },
  dev: { id: 'dev', name: 'Dev Raman', handle: 'devcooks', bio: 'Five-ingredient dinners from a tiny kitchen.', followers: 131000, following: 88, color: '#2EC4A0' },
  lina: { id: 'lina', name: 'Lina Sato', handle: 'linaskates', bio: 'Skate clips, falls included.', followers: 9800, following: 540, color: '#FF9EC2' },
  tomas: { id: 'tomas', name: 'Tomás Vidal', handle: 'tomasplays', bio: 'Guitar covers and late-night lives.', followers: 276000, following: 61, color: '#9DB8FF' },
  ama: { id: 'ama', name: 'Ama Boateng', handle: 'amatalks', bio: 'Talk shows, live every evening. Come say hi.', followers: 62500, following: 203, color: '#FFB86B' },
  pema: { id: 'pema', name: 'Pema Choden', handle: 'pemasings', bio: 'Folk songs and new covers from Thimphu.', followers: 18900, following: 240, color: '#FF8FB1', country: 'BT', level: 22 },
  tashi: { id: 'tashi', name: 'Tashi Wangdi', handle: 'tashiplays', bio: 'Mobile games every night. Say hi in chat.', followers: 7400, following: 95, color: '#7FD1FF', country: 'BT', level: 15 },
  dechen: { id: 'dechen', name: 'Dechen Lhamo', handle: 'dechenchats', bio: 'Late-night audio rooms. Everyone gets a seat.', followers: 11200, following: 310, color: '#B8E986', country: 'BT', level: 18 },
  karma: { id: 'karma', name: 'Karma Dorji', handle: 'karmadances', bio: 'Dance challenges and PK battles.', followers: 25600, following: 180, color: '#FFD08A', country: 'BT', level: 27 },
  kai: { id: 'kai', name: 'Kai Lindqvist', handle: 'kaioutside', bio: 'Sea swims and sunsets from the north.', followers: 21400, following: 150, color: '#C3A6FF' },
};

const t0 = Date.UTC(2026, 11, 8);
export const seedPosts: Post[] = [
  { id: 'p1', by: 'kai', scene: 'sunset', caption: 'Last swim before the water hits 8°C', tags: ['coldwater', 'sunset'], song: 'Low Tide · Kai', likes: 18400, createdAt: t0, comments: [{ by: 'mira', text: 'The colours!!' }, { by: 'dev', text: 'Brave. Very brave.' }] },
  { id: 'p2', by: 'mira', scene: 'bounce', caption: 'Step-hop-step. Try it at half speed first', tags: ['dance', 'tutorial'], song: 'Bounce Back · Original sound', likes: 92100, createdAt: t0, comments: [{ by: 'lina', text: 'Learning this tonight' }, { by: 'ama', text: 'My knees said no' }] },
  { id: 'p3', by: 'dev', scene: 'confetti', caption: 'Lemon pasta, 12 minutes, one pot', tags: ['dinner', 'easy'], song: 'Kitchen Radio · Dev', likes: 240300, createdAt: t0, comments: [{ by: 'kai', text: 'Making this tomorrow' }, { by: 'tomas', text: 'Saved' }] },
  { id: 'p4', by: 'tomas', scene: 'city', caption: 'Rooftop session. Song requests in the comments', tags: ['guitar', 'cover'], song: 'Night Bus · Tomás', likes: 410900, createdAt: t0, comments: [{ by: 'ama', text: 'Play the slow one again' }, { by: 'mira', text: 'This is beautiful' }] },
  { id: 'p5', by: 'lina', scene: 'waves', caption: 'Fell 9 times for this one trick', tags: ['skate', 'neverquit'], song: 'Push · Lina', likes: 5300, createdAt: t0, comments: [{ by: 'dev', text: 'Worth it' }] },
];

export const liveRooms: LiveRoom[] = [
  { id: 'b1', by: 'pema', scene: 'sunset', title: 'Evening songs from Thimphu', viewers: 3240, topic: 'Music', country: 'BT' },
  { id: 'b2', by: 'karma', scene: 'bounce', title: 'PK: Karma vs Mira, dance off', viewers: 4410, topic: 'Dance', country: 'BT', kind: 'pk', vs: 'mira' },
  { id: 'a1', by: 'dechen', scene: 'city', title: 'Late-night talk, take a seat', viewers: 620, topic: 'Chat', country: 'BT', kind: 'audio' },
  { id: 'b3', by: 'tashi', scene: 'waves', title: 'Ranked games, come watch', viewers: 1180, topic: 'Gaming', country: 'BT' },
  { id: 'l2', by: 'tomas', scene: 'sunset', title: 'Taking requests till midnight', viewers: 5230, topic: 'Music' },
  { id: 'l1', by: 'ama', scene: 'city', title: 'Evening chat: your best and worst week', viewers: 1840, topic: 'Chat' },
  { id: 'l4', by: 'mira', scene: 'bounce', title: 'Dance battle, join the queue', viewers: 3120, topic: 'Dance' },
  { id: 'l3', by: 'dev', scene: 'confetti', title: 'Cook-along: dumplings', viewers: 960, topic: 'Food' },
];

export const gifts: Gift[] = [
  { id: 'rose', name: 'Rose', cost: 10, colors: ['#FF7A8A', '#FF4F2E'] },
  { id: 'heart', name: 'Heart', cost: 50, colors: ['#FF8AB3', '#FF3D7F'] },
  { id: 'diamond', name: 'Diamond Heart', cost: 100, colors: ['#8FE3FF', '#3DA9FF'] },
  { id: 'crown', name: 'Crown', cost: 500, colors: ['#FFE07A', '#FFB21E'] },
  { id: 'supercar', name: 'Supercar', cost: 1000, colors: ['#FF8A5C', '#FF4F2E'] },
];

export const categories = [
  { id: 'Music', color: '#FF4F2E' }, { id: 'Gaming', color: '#3D7BFF' }, { id: 'Dance', color: '#FF3D7F' }, { id: 'Chat', color: '#FFB21E' },
  { id: 'Beauty', color: '#C36BFF' }, { id: 'Sports', color: '#2EC4A0' }, { id: 'Lifestyle', color: '#14A3A3' }, { id: 'Audio', color: '#1B1210' },
];

// Illustrative coin packages (Nu = Bhutanese ngultrum). Real prices come later with payments.
export const coinPackages = [
  { id: 'c100', coins: 100, bonus: 0, nu: 100 },
  { id: 'c500', coins: 500, bonus: 25, nu: 480 },
  { id: 'c1000', coins: 1000, bonus: 80, nu: 950 },
  { id: 'c5000', coins: 5000, bonus: 600, nu: 4500 },
];
export const HOST_SHARE = 0.55; // illustrative host share of gift value, from the blueprint
export const MIN_WITHDRAW_NU = 1000;

export const seedConversations: Record<string, { from: string; text: string; t: number }[]> = {
  pema: [{ from: 'pema', text: 'Thanks for the rose last night!', t: t0 + 3600e3 }],
  dechen: [{ from: 'dechen', text: 'Audio room at 10, want a seat?', t: t0 + 7200e3 }],
  dev: [{ from: 'me', text: 'That lemon pasta was great', t: t0 }, { from: 'dev', text: 'Glad you liked it!', t: t0 + 600e3 }],
};

export const seedNotifications = [
  { id: 'n1', icon: 'user', text: 'Karma Dorji started following you', t: t0 + 9000e3 },
  { id: 'n2', icon: 'live', text: 'Pema Choden is live: Evening songs from Thimphu', t: t0 + 8000e3 },
  { id: 'n3', icon: 'gift', text: 'Welcome bonus: 500 coins added to your wallet', t: t0 + 100e3 },
  { id: 'n4', icon: 'chat', text: 'YAKKIT: please read our community guidelines', t: t0 },
];

export const chatNames = ['sonam.d', 'yeshi_', 'ugyen.t', 'kinley', 'sunny.k', 'bao_bun', 'reza77', 'lila.m', 'nkem', 'juno', 'oscar.p', 'mei', 'tariq_', 'zoe.r', 'femi', 'yuki'];
export const chatLines = ['hiii from Lagos', 'first time here', 'this is so fun', 'can you say hi to me?', 'lol', 'where are you streaming from?', 'love this', 'the vibe tonight', 'greetings from Manila', 'play the slow one!', 'who else is up late', 'hello everyone', 'so good', 'that was amazing'];
