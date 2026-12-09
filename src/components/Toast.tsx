import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { c, font, nativeDriver } from '@/theme';

let show: (t: string) => void = () => {};
export const toast = (t: string) => show(t);

export function ToastHost() {
  const [text, setText] = useState('');
  const o = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    show = (t) => {
      setText(t); clearTimeout(timer);
      Animated.spring(o, { toValue: 1, useNativeDriver: nativeDriver, speed: 18, bounciness: 8 }).start();
      timer = setTimeout(() => Animated.timing(o, { toValue: 0, duration: 200, useNativeDriver: nativeDriver }).start(), 1600);
    };
    return () => clearTimeout(timer);
  }, [o]);
  return (
    <Animated.View pointerEvents="none" style={[s.t, { opacity: o, transform: [{ translateY: o.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]} accessibilityLiveRegion="polite">
      <Text style={s.x}>{text}</Text>
    </Animated.View>
  );
}
const s = StyleSheet.create({
  t: { position: 'absolute', bottom: 96, alignSelf: 'center', maxWidth: '88%', backgroundColor: c.ink, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9, zIndex: 99 },
  x: { fontFamily: font.medium, color: c.cream, fontSize: 14, textAlign: 'center' },
});
