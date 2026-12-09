import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { creators } from '@/data/seed';
import { useApp } from '@/store';
import { c, font } from '@/theme';
import { Sheet } from './Sheet';
import { toast } from './Toast';

const reasons = ['Harassment or bullying', 'Nudity or sexual content', 'Violence or dangerous acts', 'Hate speech', 'Scam or fraud', 'Underage user', 'Something else'];

// Report and block, as the blueprint's trust-and-safety rules ask for. Reports go to moderators once the backend exists.
export function ReportSheet({ userId, open, onClose, dark }: { userId: string; open: boolean; onClose: () => void; dark?: boolean }) {
  const [mode, setMode] = useState<'menu' | 'report'>('menu');
  const blocked = useApp((s) => !!s.blocked[userId]);
  const name = creators[userId]?.name ?? 'this user';
  const ink = dark ? c.cream : c.ink;
  const close = () => { setMode('menu'); onClose(); };
  return (
    <Sheet open={open} onClose={close} title={mode === 'menu' ? name : `Report ${name}`} dark={dark}>
      {mode === 'menu' ? <>
        <Pressable style={s.item} onPress={() => setMode('report')}><Text style={[s.t, { color: ink }]}>Report</Text></Pressable>
        <Pressable style={s.item} onPress={() => { useApp.getState().toggleBlock(userId); toast(blocked ? `Unblocked ${name}` : `Blocked ${name}`); close(); }}>
          <Text style={[s.t, { color: c.coral }]}>{blocked ? 'Unblock' : 'Block'}</Text>
        </Pressable>
      </> : reasons.map((r) => (
        <Pressable key={r} style={s.item} onPress={() => { toast('Thanks. Our moderators will review this.'); close(); }}>
          <Text style={[s.t, { color: ink }]}>{r}</Text>
        </Pressable>
      ))}
    </Sheet>
  );
}
const s = StyleSheet.create({
  item: { minHeight: 50, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#8884' },
  t: { fontFamily: font.medium, fontSize: 16 },
});
