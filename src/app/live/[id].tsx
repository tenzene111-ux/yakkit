import { Redirect, useLocalSearchParams } from 'expo-router';
import { AudioRoom } from '@/components/live/AudioRoom';
import { HostRoom } from '@/components/live/HostRoom';
import { VideoRoom } from '@/components/live/VideoRoom';
import { liveRooms } from '@/data/seed';
import { useApp } from '@/store';

export default function Room() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const hostOk = useApp((s) => s.host.status === 'approved');
  if (id === 'host') return hostOk ? <HostRoom /> : <Redirect href="/host" />;
  const room = liveRooms.find((r) => r.id === id);
  if (!room) return <Redirect href="/live" />;
  return room.kind === 'audio' ? <AudioRoom room={room} /> : <VideoRoom room={room} />;
}
