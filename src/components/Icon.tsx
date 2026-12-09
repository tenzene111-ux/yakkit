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
  search: <><Circle cx={11} cy={11} r={6.5} /><Path d="M16 16l4.5 4.5" /></>,
  bell: <Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" />,
  mic: <><Rect x={9} y={3} width={6} height={11} rx={3} /><Path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></>,
  micOff: <><Path d="M9 9V6a3 3 0 0 1 6 0v5M15 13.5A3 3 0 0 1 9 11M5.5 11a6.5 6.5 0 0 0 10.4 5.2M18.5 11a6.5 6.5 0 0 1-.6 2.7M12 17.5V21M4 4l16 16" /></>,
  hand: <Path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6 7-2.7 0-4.3-1.3-5.6-3.6L3.6 14a1.4 1.4 0 0 1 2.3-1.5L8 15" />,
  wallet: <><Rect x={3} y={6} width={18} height={14} rx={3} /><Path d="M3 10h18M16 15h2M6 6l9-3 1.5 3" /></>,
  star: <Path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z" />,
  chevron: <Path d="M9 5l7 7-7 7" />,
  settings: <><Circle cx={12} cy={12} r={3} /><Path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>,
  shield: <Path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />,
  flag: <Path d="M5 21V4M5 4h11l-2 4 2 4H5" />,
  more: <><Circle cx={5} cy={12} r={1.3} /><Circle cx={12} cy={12} r={1.3} /><Circle cx={19} cy={12} r={1.3} /></>,
  phone: <Rect x={7} y={2.5} width={10} height={19} rx={2.5} />,
  users: <><Circle cx={9} cy={8} r={3.5} /><Path d="M2.5 20c.7-3.8 3.4-5.5 6.5-5.5s5.8 1.7 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.4 3.6 5.2" /></>,
  trophy: <Path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.5 4.5 3.7 4.7M16 6h3.5c0 3-1.5 4.5-3.7 4.7M12 13v4M8.5 20.5h7l-.8-3.5H9.3z" />,
  mail: <><Rect x={3} y={5} width={18} height={14} rx={2.5} /><Path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></>,
  globe: <><Circle cx={12} cy={12} r={9} /><Path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z" /></>,
  logout: <Path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />,
  help: <><Circle cx={12} cy={12} r={9} /><Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17.2v.3" /></>,
  bolt: <Path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" />,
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
      {id === 'heart' && <><Path d="M50 86S14 64 14 38a18 18 0 0 1 36-6 18 18 0 0 1 36 6c0 26-36 48-36 48z" fill="#FF3D7F" /><Path d="M30 30a10 10 0 0 1 12-4" stroke="#FFB3CC" strokeWidth={5} fill="none" strokeLinecap="round" /></>}
      {id === 'diamond' && <><Path d="M22 34l14-16h28l14 16-28 50z" fill="#3DA9FF" /><Path d="M22 34h56M36 18l-4 16 18 50 18-50-4-16M32 34l18-16 18 16" stroke="#C7EDFF" strokeWidth={2.5} fill="none" /><Path d="M50 46c-5-6-12-2-9 4 2 4 9 8 9 8s7-4 9-8c3-6-4-10-9-4z" fill="#FF3D7F" /></>}
      {id === 'supercar' && <><Path d="M8 64c0-8 6-12 14-13l14-13c4-3 8-4 14-4h10c6 0 10 3 14 8l6 9c8 1 12 5 12 13v4H8z" fill="#FF4F2E" /><Path d="M40 40h12v12H30zM56 40h8l7 12H56z" fill="#BFE6FF" /><Circle cx={28} cy={70} r={10} fill="#1B1210" /><Circle cx={72} cy={70} r={10} fill="#1B1210" /><Circle cx={28} cy={70} r={4} fill="#FFC53D" /><Circle cx={72} cy={70} r={4} fill="#FFC53D" /></>}
      {id === 'rocket' && <><Path d="M50 8c16 12 20 34 14 58H36C30 42 34 20 50 8z" fill="#F4EDE8" /><Circle cx={50} cy={38} r={8} fill="#3D7BFF" /><Path d="M36 56l-12 18 14-4zM64 56l12 18-14-4z" fill="#FF4F2E" /><Path d="M40 68h20l-4 22h-12z" fill="#FFC53D" /></>}
      {id === 'crown' && <><Path d="M14 70L10 28l22 18 18-30 18 30 22-18-4 42z" fill="#FFC53D" /><Rect x={14} y={70} width={72} height={12} rx={3} fill="#E0A100" /><Circle cx={50} cy={52} r={7} fill="#FF4F2E" /><Circle cx={30} cy={58} r={5} fill="#2EC4A0" /><Circle cx={70} cy={58} r={5} fill="#2EC4A0" /></>}
    </Svg>
  );
}
