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
      Animated.timing(o, { toValue: 1, duration: 150, useNativeDriver: nativeDriver }).start();
      timer = setTimeout(() => Animated.timing(o, { toValue: 0, duration: 200, useNativeDriver: nativeDriver }).start(), 1600);
    };
    return () => clearTimeout(timer);
  }, [o]);
  return (
    <Animated.View pointerEvents="none" style={[s.t, { opacity: o }]} accessibilityLiveRegion="polite">
      <Text style={s.x}>{text}</Text>
    </Animated.View>
  );
}
const s = StyleSheet.create({
  t: { position: 'absolute', top: 70, alignSelf: 'center', backgroundColor: c.cream, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9, zIndex: 99 },
  x: { fontFamily: font.medium, color: c.ink, fontSize: 14 },
});
