import { Text, View } from 'react-native';
import { creators } from '@/data/seed';
import { useApp } from '@/store';
import { c, font } from '@/theme';

export function useWho(id: string) {
  const me = useApp((s) => s.me);
  if (id === 'me') return { name: me.name, handle: me.handle, color: c.coral, bio: me.bio };
  const u = creators[id];
  return { name: u.name, handle: u.handle, color: u.color, bio: u.bio };
}

export function Avatar({ id, size = 44, ring }: { id: string; size?: number; ring?: string }) {
  const u = useWho(id);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: u.color, alignItems: 'center', justifyContent: 'center', borderWidth: ring ? Math.max(2, size / 24) : 0, borderColor: ring }}>
      <Text style={{ fontFamily: font.black, fontSize: size * 0.42, color: id === 'me' ? '#fff' : c.ink }}>{u.name.charAt(0)}</Text>
    </View>
  );
}
