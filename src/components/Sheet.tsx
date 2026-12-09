import { ReactNode, useEffect, useRef } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { c, font, nativeDriver } from '@/theme';
import { Icon } from './Icon';

export function Sheet({ open, onClose, title, children, footer, dark }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; dark?: boolean }) {
  const y = useRef(new Animated.Value(400)).current;
  const insets = useSafeAreaInsets();
  useEffect(() => { if (open) Animated.spring(y, { toValue: 0, useNativeDriver: nativeDriver, bounciness: 4 }).start(); else y.setValue(400); }, [open, y]);
  const bg = dark ? c.nightCard : c.card, ink = dark ? c.cream : c.ink;
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.wrap} pointerEvents="box-none">
        <Animated.View style={[s.sheet, { backgroundColor: bg, paddingBottom: Math.max(insets.bottom, 12), transform: [{ translateY: y }] }]}>
          <View style={s.grab} />
          <View style={s.head}>
            <Text style={[s.title, { color: ink }]}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={10} style={s.x} accessibilityLabel="Close"><Icon name="x" color={ink} /></Pressable>
          </View>
          <View style={{ paddingHorizontal: 18, flexShrink: 1 }}>{children}</View>
          {footer}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#0008' },
  wrap: { flex: 1, justifyContent: 'flex-end', maxWidth: 440, width: '100%', alignSelf: 'center' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '78%' },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#8885', marginTop: 8 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 18, paddingRight: 8, paddingVertical: 6 },
  title: { fontFamily: font.bold, fontSize: 17 },
  x: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
