import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { SceneKind } from '@/data/seed';
import { nativeDriver } from '@/theme';

// Animated stand-in for a real video clip, so sample posts and live rooms look alive.
function useLoop(active: boolean, duration: number, mode: 'pingpong' | 'linear' = 'pingpong') {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) { v.stopAnimation(); return; }
    const ease = mode === 'linear' ? Easing.linear : Easing.inOut(Easing.quad);
    const anim = mode === 'linear'
      ? Animated.loop(Animated.timing(v, { toValue: 1, duration, easing: ease, useNativeDriver: nativeDriver }), { iterations: -1, resetBeforeIteration: true })
      : Animated.loop(Animated.sequence([
          Animated.timing(v, { toValue: 1, duration: duration / 2, easing: ease, useNativeDriver: nativeDriver }),
          Animated.timing(v, { toValue: 0, duration: duration / 2, easing: ease, useNativeDriver: nativeDriver }),
        ]));
    anim.start();
    return () => anim.stop();
  }, [active, duration, mode, v]);
  return v;
}

const fill = StyleSheet.absoluteFill;

function Sunset({ a }: { a: boolean }) {
  const sun = useLoop(a, 5000), boat = useLoop(a, 14000, 'linear');
  return (
    <View style={fill}>
      <LinearGradient colors={['#FF6A3D', '#FFC53D']} style={fill} />
      <Animated.View style={{ position: 'absolute', alignSelf: 'center', top: '40%', transform: [{ translateY: sun.interpolate({ inputRange: [0, 1], outputRange: [0, -16] }) }] }}>
        <View style={{ width: 150, height: 150, borderRadius: 75, backgroundColor: '#FFF3D0' }} />
      </Animated.View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: '56%', backgroundColor: '#1E5A7A' }}>
        <View style={{ height: 26, backgroundColor: '#2F7FA3' }} />
        {[0, 1, 2, 3].map((i) => <View key={i} style={{ alignSelf: 'center', marginTop: 22 + i * 6, width: `${60 - i * 14}%`, height: 5, borderRadius: 3, backgroundColor: '#FFD98A', opacity: 0.7 }} />)}
      </View>
      <Animated.View style={{ position: 'absolute', top: '49%', left: 0, transform: [{ translateX: boat.interpolate({ inputRange: [0, 1], outputRange: [-80, 520] }) }] }}>
        <Svg width={56} height={56} viewBox="0 0 56 56"><Path d="M26 4v40L48 44z" fill="#FFF6EF" /><Path d="M2 46h50l-8 10H10z" fill="#1B1210" /></Svg>
      </Animated.View>
    </View>
  );
}

function Bounce({ a }: { a: boolean }) {
  const hop = useLoop(a, 1100);
  return (
    <View style={[fill, { backgroundColor: '#2A1648' }]}>
      {[[12, 14], [78, 22], [24, 36], [66, 46]].map(([x, y], i) => <View key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff', opacity: 0.8 }} />)}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '28%', backgroundColor: '#FF4F2E', flexDirection: 'row', justifyContent: 'space-around' }}>
        {[0, 1, 2, 3, 4].map((i) => <View key={i} style={{ width: 30, backgroundColor: '#FF7350' }} />)}
      </View>
      <Animated.View style={{ position: 'absolute', alignSelf: 'center', bottom: '27%', width: 110, height: 18, borderRadius: 9, backgroundColor: '#0005', transform: [{ scaleX: hop.interpolate({ inputRange: [0, 1], outputRange: [1, 0.45] }) }] }} />
      <Animated.View style={{ position: 'absolute', alignSelf: 'center', bottom: '28%', transform: [{ translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -240] }) }] }}>
        <View style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: '#FFC53D', borderTopWidth: 10, borderTopColor: '#FFE08A' }} />
      </Animated.View>
    </View>
  );
}

function Waves({ a }: { a: boolean }) {
  const w = useLoop(a, 6000, 'linear');
  const d = useMemo(() => 'M0 20 ' + Array.from({ length: 12 }, (_, k) => `q45 ${k % 2 ? 26 : -26} 90 0`).join(' ') + ' V400 H0z', []);
  return (
    <View style={[fill, { backgroundColor: '#7FD6F0', overflow: 'hidden' }]}>
      <View style={{ position: 'absolute', right: '14%', top: '12%', width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFF6C9' }} />
      {['#3FB2D9', '#2490C0', '#1B6E9C', '#124D73'].map((col, i) => (
        <Animated.View key={col} style={{ position: 'absolute', left: 0, top: `${44 + i * 12}%`, transform: [{ translateX: w.interpolate({ inputRange: [0, 1], outputRange: [0, i % 2 ? -180 : -360] }) }] }}>
          <Svg width={1080} height={400}><Path d={d} fill={col} /></Svg>
        </Animated.View>
      ))}
    </View>
  );
}

function City({ a }: { a: boolean }) {
  const blink = useLoop(a, 2400);
  const blocks = [[0, 52, 20], [18, 40, 18], [35, 58, 17], [51, 34, 22], [72, 46, 28]];
  return (
    <View style={[fill, { backgroundColor: '#1A1440' }]}>
      <View style={{ position: 'absolute', right: '18%', top: '12%', width: 70, height: 70, borderRadius: 35, backgroundColor: '#FFF3D0' }} />
      <View style={{ position: 'absolute', right: '15%', top: '10.5%', width: 70, height: 70, borderRadius: 35, backgroundColor: '#1A1440' }} />
      {blocks.map(([x, y, w], i) => (
        <View key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${w}%`, bottom: 0, backgroundColor: i % 2 ? '#2C2266' : '#241C58', flexDirection: 'row', flexWrap: 'wrap', padding: 8, gap: 10, alignContent: 'flex-start' }}>
          {Array.from({ length: 12 }, (_, k) => (
            <Animated.View key={k} style={{ width: 10, height: 14, backgroundColor: '#FFC53D', opacity: (k + i) % 3 === 0 ? blink.interpolate({ inputRange: [0, 1], outputRange: [1, 0.2] }) : 0.9 }} />
          ))}
        </View>
      ))}
    </View>
  );
}

function Confetti({ a }: { a: boolean }) {
  const spin = useLoop(a, 12000, 'linear');
  return (
    <View style={[fill, { backgroundColor: '#FFF3EA', alignItems: 'center', justifyContent: 'center' }]}>
      <View style={{ width: 260, height: 260, borderRadius: 130, backgroundColor: '#2EC4A0', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 190, height: 190, borderRadius: 95, backgroundColor: '#FFF8F3' }} />
      </View>
      <Animated.View style={{ position: 'absolute', transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg width={160} height={160} viewBox="0 0 160 160">
          {Array.from({ length: 10 }, (_, k) => {
            const ang = (k * 36 * Math.PI) / 180, x = 80 + Math.cos(ang) * 62, y = 80 + Math.sin(ang) * 62;
            return <Rect key={k} x={x - 9} y={y - 9} width={18} height={18} rx={4} fill={['#FF4F2E', '#FFC53D', '#2EC4A0'][k % 3]} transform={`rotate(${k * 20} ${x} ${y})`} />;
          })}
          <Circle cx={80} cy={80} r={24} fill="#FFC53D" />
        </Svg>
      </Animated.View>
    </View>
  );
}

function Host({ color, a }: { color: string; a: boolean }) {
  const sway = useLoop(a, 3200);
  return (
    <Animated.View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '68%', transform: [{ rotate: sway.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '2deg'] }) }] }}>
      <Svg width="100%" height="100%" viewBox="40 300 280 340" preserveAspectRatio="xMidYMax meet">
        <Path d="M70 640c0-110 50-170 110-170s110 60 110 170z" fill={color} />
        <Path d="M180 470c60 0 110 60 110 170h-40c0-90-30-150-70-170z" fill="#0003" />
        <Rect x={160} y={430} width={40} height={50} rx={10} fill="#C98B6B" />
        <Circle cx={180} cy={390} r={62} fill="#D9A07F" />
        <Path d="M118 384c0-50 30-72 62-72s62 22 62 72c-14-26-40-34-62-34s-48 8-62 34z" fill="#2B1A14" />
        <Circle cx={160} cy={392} r={5} fill="#2B1A14" />
        <Circle cx={200} cy={392} r={5} fill="#2B1A14" />
        <Path d="M164 418q16 12 32 0" stroke="#2B1A14" strokeWidth={4} fill="none" strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}

export function Scene({ kind, active = true, host }: { kind: SceneKind; active?: boolean; host?: string }) {
  const S = { sunset: Sunset, bounce: Bounce, waves: Waves, city: City, confetti: Confetti }[kind];
  return (
    <View style={[fill, { overflow: 'hidden' }]} pointerEvents="none">
      <S a={active} />
      {host && <Host color={host} a={active} />}
    </View>
  );
}
