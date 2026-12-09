// Sample content for the first version. Replace with the backend (see README) later.
export type SceneKind = 'sunset' | 'bounce' | 'waves' | 'city' | 'confetti';

export type Creator = { id: string; name: string; handle: string; bio: string; followers: number; following: number; color: string };
export type Post = {
  id: string; by: string; caption: string; tags: string[]; song: string;
  likes: number; comments: { by: string; text: string }[];
  scene: SceneKind; videoUri?: string; createdAt: number;
};
export type LiveRoom = { id: string; by: string; title: string; viewers: number; scene: SceneKind; topic: string };
export type Gift = { id: string; name: string; cost: number; colors: [string, string] };

export const creators: Record<string, Creator> = {
  mira: { id: 'mira', name: 'Mira Okafor', handle: 'miramoves', bio: 'Dance every day. Slow first, then fast.', followers: 48200, following: 312, color: '#FFC53D' },
  dev: { id: 'dev', name: 'Dev Raman', handle: 'devcooks', bio: 'Five-ingredient dinners from a tiny kitchen.', followers: 131000, following: 88, color: '#2EC4A0' },
  lina: { id: 'lina', name: 'Lina Sato', handle: 'linaskates', bio: 'Skate clips, falls included.', followers: 9800, following: 540, color: '#FF9EC2' },
  tomas: { id: 'tomas', name: 'Tomás Vidal', handle: 'tomasplays', bio: 'Guitar covers and late-night lives.', followers: 276000, following: 61, color: '#9DB8FF' },
  ama: { id: 'ama', name: 'Ama Boateng', handle: 'amatalks', bio: 'Talk shows, live every evening. Come say hi.', followers: 62500, following: 203, color: '#FFB86B' },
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
  { id: 'l2', by: 'tomas', scene: 'sunset', title: 'Taking requests till midnight', viewers: 5230, topic: 'Music' },
  { id: 'l1', by: 'ama', scene: 'city', title: 'Evening chat: your best and worst week', viewers: 1840, topic: 'Chat' },
  { id: 'l4', by: 'mira', scene: 'bounce', title: 'Dance battle, join the queue', viewers: 3120, topic: 'Dance' },
  { id: 'l3', by: 'dev', scene: 'confetti', title: 'Cook-along: dumplings', viewers: 960, topic: 'Food' },
];

export const gifts: Gift[] = [
  { id: 'rose', name: 'Rose', cost: 1, colors: ['#FF7A8A', '#FF4F2E'] },
  { id: 'bubble', name: 'Yak bubble', cost: 10, colors: ['#FF8A5C', '#FF4F2E'] },
  { id: 'rocket', name: 'Rocket', cost: 50, colors: ['#7FB8FF', '#3D7BFF'] },
  { id: 'crown', name: 'Crown', cost: 200, colors: ['#FFE07A', '#FFB21E'] },
];

export const chatNames = ['sunny.k', 'bao_bun', 'reza77', 'lila.m', 'nkem', 'juno', 'oscar.p', 'mei', 'tariq_', 'zoe.r', 'femi', 'yuki'];
export const chatLines = ['hiii from Lagos', 'first time here', 'this is so fun', 'can you say hi to me?', 'lol', 'where are you streaming from?', 'love this', 'the vibe tonight', 'greetings from Manila', 'play the slow one!', 'who else is up late', 'hello everyone', 'so good', 'that was amazing'];
