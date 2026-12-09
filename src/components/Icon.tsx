import Svg, { Circle, Path, Rect } from 'react-native-svg';

const paths: Record<string, React.ReactNode> = {
  home: <Path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  live: <><Circle cx={12} cy={12} r={2.5} /><Path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2" /></>,
  plus: <Path d="M12 5v14M5 12h14" />,
  user: <><Circle cx={12} cy={8} r={4} /><Path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5" /></>,
  heart: <Path d="M12 20.5s-8-4.9-8-10.9A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8 3.2c0 6-8 10.9-8 10.9z" />,
  chat: <Path d="M4 5h16v11H9l-5 4z" />,
  share: <Path d="M14 4l7 7-7 7v-4c-5 0-8 1.5-11 5 1-6 4-10 11-10z" />,
  x: <Path d="M6 6l12 12M18 6L6 18" />,
  back: <Path d="M15 5l-7 7 7 7" />,
  gift: <><Rect x={3.5} y={9} width={17} height={11} rx={1.5} /><Path d="M2.5 9h19M12 9v11M12 9c-2-4-6-5-6-2.5S10 9 12 9zm0 0c2-4 6-5 6-2.5S14 9 12 9z" /></>,
  note: <><Path d="M9 18V5l11-2v13" /><Circle cx={6} cy={18} r={3} /><Circle cx={17} cy={16} r={3} /></>,
  send: <Path d="M4 12l16-8-6 16-2.5-6.5z" />,
  play: <Path d="M7 4l13 8-13 8z" />,
  eye: <><Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><Circle cx={12} cy={12} r={3} /></>,
  video: <><Rect x={3} y={6} width={13} height={12} rx={2} /><Path d="M16 10l5-3v10l-5-3z" /></>,
  edit: <Path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />,
};

export function Icon({ name, size = 24, color = '#fff', fill = 'none', width = 2 }: { name: keyof typeof paths | string; size?: number; color?: string; fill?: string; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </Svg>
  );
}

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Path d="M4 6h24v15H13l-7 6v-6H4z" fill="#FF4F2E" />
      <Path d="M10 11l3 4 3-4M16 11l3 4 3-4" stroke="#FFC53D" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Coin({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={10} fill="#FFC53D" />
      <Circle cx={12} cy={12} r={6.5} fill="none" stroke="#D98A00" strokeWidth={2} />
      <Path d="M12 8v8" stroke="#D98A00" strokeWidth={2} />
    </Svg>
  );
}

export function GiftArt({ id, size = 56 }: { id: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {id === 'rose' && <><Circle cx={50} cy={40} r={20} fill="#FF4F2E" /><Path d="M50 22c-8 6-10 14-2 18M50 22c8 6 10 14 2 18" stroke="#C23215" strokeWidth={3} fill="none" /><Path d="M50 60v30M50 75c-10-4-16 0-18 4 8 2 14 0 18-4z" stroke="#3BAF6A" strokeWidth={5} fill="#3BAF6A" /></>}
      {id === 'bubble' && <><Path d="M14 22h72v44H44L26 82V66H14z" fill="#FF4F2E" /><Path d="M32 36l8 10 8-10M50 36l8 10 8-10" stroke="#FFC53D" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}
      {id === 'rocket' && <><Path d="M50 8c16 12 20 34 14 58H36C30 42 34 20 50 8z" fill="#F4EDE8" /><Circle cx={50} cy={38} r={8} fill="#3D7BFF" /><Path d="M36 56l-12 18 14-4zM64 56l12 18-14-4z" fill="#FF4F2E" /><Path d="M40 68h20l-4 22h-12z" fill="#FFC53D" /></>}
      {id === 'crown' && <><Path d="M14 70L10 28l22 18 18-30 18 30 22-18-4 42z" fill="#FFC53D" /><Rect x={14} y={70} width={72} height={12} rx={3} fill="#E0A100" /><Circle cx={50} cy={52} r={7} fill="#FF4F2E" /><Circle cx={30} cy={58} r={5} fill="#2EC4A0" /><Circle cx={70} cy={58} r={5} fill="#2EC4A0" /></>}
    </Svg>
  );
}
