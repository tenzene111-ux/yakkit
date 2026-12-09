import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_500Medium } from '@expo-google-fonts/outfit/500Medium';
import { Outfit_700Bold } from '@expo-google-fonts/outfit/700Bold';
import { Outfit_800ExtraBold } from '@expo-google-fonts/outfit/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Logo } from '@/components/Icon';
import { ToastHost } from '@/components/Toast';
import { c } from '@/theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function Root() {
  const [loaded] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_700Bold, Outfit_800ExtraBold });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.coral, alignItems: 'center', justifyContent: 'center' }}><Logo size={96} /></View>;
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {/* On a wide web screen, show the app in a phone-width column. */}
      <View style={s.outer}>
        <View style={s.inner}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.night } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="live/[id]" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="user/[id]" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
          </Stack>
          <ToastHost />
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  outer: { flex: 1, backgroundColor: Platform.OS === 'web' ? c.coral : c.night, alignItems: 'center' },
  inner: { flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 440 : undefined, backgroundColor: c.night, overflow: 'hidden' },
});
