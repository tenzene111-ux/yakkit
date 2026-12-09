import { Redirect } from 'expo-router';
import { BottomTabBarProps, Tabs } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { tap } from '@/components/fx';
import { unreadCount, useApp } from '@/store';
import { c, font } from '@/theme';

const items: Record<string, { label: string; icon: string }> = {
  index: { label: 'Home', icon: 'home' },
  live: { label: 'Live', icon: 'live' },
  create: { label: 'Post', icon: 'plus' },
  inbox: { label: 'Inbox', icon: 'chat' },
  me: { label: 'Me', icon: 'user' },
};

function Bar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const unread = useApp((st) => unreadCount(st.chats, st.readAt));
  return (
    <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route, i) => {
        const name = route.name;
        const it = items[name]; if (!it) return null;
        const on = state.index === i;
        const go = () => { tap(); navigateToTab(route.key); };
        if (name === 'create') return (
          <Pressable key={name} onPress={go} style={s.tab} accessibilityLabel="Post a video" accessibilityRole="button">
            <View style={s.plus}><Icon name="plus" color="#fff" width={2.6} /></View>
          </Pressable>
        );
        return (
          <Pressable key={name} onPress={go} style={s.tab} accessibilityRole="tab" accessibilityState={{ selected: on }}>
            <Icon name={it.icon} color={on ? c.cream : c.creamMute} fill={on && name !== 'live' ? c.cream : 'none'} width={on ? 2.2 : 2} />
            <Text style={[s.label, { color: on ? c.cream : c.creamMute }]}>{it.label}</Text>
            {on && <View style={s.dot} />}
            {name === 'inbox' && unread > 0 && <View style={s.badge}><Text style={s.badgeT}>{unread}</Text></View>}
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const hydrated = useApp((st) => st.hydrated);
  const signedIn = useApp((st) => st.signedIn);
  if (!hydrated) return <View style={{ flex: 1, backgroundColor: c.night }} />;
  if (!signedIn) return <Redirect href="/welcome" />;
  return (
    <Tabs tabBar={(p) => <Bar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="live" />
      <Tabs.Screen name="create" />
      <Tabs.Screen name="inbox" />
      <Tabs.Screen name="me" />
    </Tabs>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: c.night, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.nightLine, paddingTop: 6 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 50, gap: 2 },
  label: { fontFamily: font.medium, fontSize: 12 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: c.coral, marginTop: 1 },
  badge: { position: 'absolute', top: 4, right: '26%', minWidth: 18, height: 18, borderRadius: 9, backgroundColor: c.coral, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeT: { fontFamily: font.bold, color: '#fff', fontSize: 11 },
  plus: { width: 52, height: 36, borderRadius: 14, backgroundColor: c.coral, alignItems: 'center', justifyContent: 'center', shadowColor: c.coral, shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
});
