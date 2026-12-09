import { Platform } from 'react-native';

// YAKKIT design tokens. Video screens are always dark; browse screens use warm paper.
export const c = {
  coral: '#FF4F2E',
  coralDeep: '#E03A1B',
  sun: '#FFC53D',
  mint: '#2EC4A0',
  ink: '#1B1210',
  paper: '#FFF8F3',
  card: '#FFFFFF',
  line: '#F1E4DA',
  mute: '#85756D',
  night: '#0F0C0B',
  nightCard: '#1F1917',
  nightLine: '#3A2F2B',
  cream: '#FFF6EF',
  creamMute: '#CDBDB4',
};

export const font = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  bold: 'Outfit_700Bold',
  black: 'Outfit_800ExtraBold',
};

export const radius = { sm: 12, md: 18, lg: 26, pill: 999 };

export const nativeDriver = Platform.OS !== 'web';

export const fmt = (n: number) =>
  n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M'
  : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.0', '') + 'K'
  : n.toLocaleString('en-US');

export const ago = (t: number) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  return m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`;
};
