import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Button } from '@/components/Button';
import { Icon, Logo } from '@/components/Icon';
import { toast } from '@/components/Toast';
import { u } from '@/components/ui';
import { FloatIn } from '@/components/fx';
import { useApp } from '@/store';
import { c, font } from '@/theme';

type Step = 'start' | 'code' | 'profile';
const countries = [{ id: 'BT', label: 'Bhutan' }, { id: 'IN', label: 'India' }, { id: 'NP', label: 'Nepal' }, { id: 'OT', label: 'Other' }];
const year = new Date().getFullYear();

function GoogleG() {
  return <Svg width={20} height={20} viewBox="0 0 48 48"><Path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.6 9.5 24 9.5z" /><Path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z" /><Path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8z" /><Path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z" /></Svg>;
}

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const signedIn = useApp((s) => s.signedIn);
  const me = useApp((s) => s.me);
  const [step, setStep] = useState<Step>('start');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [birth, setBirth] = useState('');
  const [country, setCountry] = useState('BT');
  const [terms, setTerms] = useState(false);
  if (signedIn) return <Redirect href="/" />;

  const digits = phone.replace(/\D/g, '');
  const sendCode = () => { if (digits.length < 8) { toast('Enter your phone number'); return; } setStep('code'); toast('Code sent (demo: use any 6 digits)'); };
  const verify = () => { if (code.replace(/\D/g, '').length !== 6) { toast('Enter the 6-digit code'); return; } setStep('profile'); };
  const by = Number(birth);
  const age = by ? year - by : 0;
  const finish = () => {
    if (!name.trim() || !handle.trim()) { toast('Add a name and username'); return; }
    if (!by || by < 1900 || by > year) { toast('Enter your birth year'); return; }
    if (age < 13) { toast('You must be at least 13 to use YAKKIT'); return; }
    if (!terms) { toast('Please accept the terms to continue'); return; }
    useApp.getState().signIn({ me: { ...me, name: name.trim(), handle: handle.trim().replace(/[^\w.]/g, '').toLowerCase(), birthYear: by, country } });
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.paper }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={[c.coral, '#FF7A45', c.sun]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.hero, { paddingTop: insets.top + 36 }]}>
          <FloatIn><View style={s.logoBox}><Logo size={64} /></View></FloatIn>
          <FloatIn delay={120}><Text style={s.brand}>YAKKIT</Text></FloatIn>
          <FloatIn delay={220}><Text style={s.tag}>Go live. Get loud. Find your people.</Text></FloatIn>
        </LinearGradient>
        <View style={s.body}>
          {step === 'start' && <>
            <Text style={s.h}>Sign in or create an account</Text>
            <View style={s.phoneRow}>
              <View style={s.cc}><Text style={s.ccT}>+975</Text></View>
              <TextInput value={phone} onChangeText={setPhone} placeholder="Phone number" placeholderTextColor={c.mute} keyboardType="phone-pad" style={[u.input, { flex: 1 }]} accessibilityLabel="Phone number" maxLength={15} />
            </View>
            <Button label="Get code" onPress={sendCode} style={{ marginTop: 12 }} />
            <Text style={s.or}>or continue with</Text>
            <View style={s.social}>
              <Pressable style={s.socialB} onPress={() => setStep('profile')} accessibilityLabel="Continue with Google"><GoogleG /><Text style={s.socialT}>Google</Text></Pressable>
              <Pressable style={[s.socialB, { backgroundColor: c.ink, borderColor: c.ink }]} onPress={() => setStep('profile')} accessibilityLabel="Continue with Apple">
                <Svg width={18} height={20} viewBox="0 0 17 20"><Path fill="#fff" d="M14 10.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8C4 5.1 2.5 6 1.6 7.5c-1.8 3.1-.5 7.6 1.3 10.1.8 1.2 1.8 2.6 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.6-1-2.7-4.3zM11.6 3.4C12.3 2.6 12.8 1.4 12.6.3c-1 0-2.3.7-3 1.5-.7.8-1.2 2-1.1 3.1 1.2.1 2.4-.6 3.1-1.5z" /></Svg>
                <Text style={[s.socialT, { color: '#fff' }]}>Apple</Text>
              </Pressable>
            </View>
            <Button label="Continue as guest" kind="soft" onPress={() => { useApp.getState().signIn({ guest: true }); router.replace('/'); }} style={{ marginTop: 12 }} />
            <Text style={s.fine}>By continuing you agree to the YAKKIT Terms and Privacy Policy. Sign-in is a demo for now: no code is really sent.</Text>
          </>}

          {step === 'code' && <>
            <Text style={s.h}>Enter the code</Text>
            <Text style={s.p}>We sent a 6-digit code to +975 {digits}.</Text>
            <TextInput value={code} onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))} placeholder="••••••" placeholderTextColor={c.mute} keyboardType="number-pad" style={[u.input, s.code]} accessibilityLabel="Verification code" autoFocus />
            <Button label="Verify" onPress={verify} style={{ marginTop: 12 }} />
            <Pressable onPress={() => setStep('start')} style={s.link}><Text style={s.linkT}>Change number</Text></Pressable>
          </>}

          {step === 'profile' && <>
            <Text style={s.h}>Set up your profile</Text>
            <Text style={u.label}>Display name</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={c.mute} style={u.input} maxLength={30} accessibilityLabel="Display name" />
            <Text style={u.label}>Username</Text>
            <TextInput value={handle} onChangeText={setHandle} placeholder="username" placeholderTextColor={c.mute} style={u.input} autoCapitalize="none" maxLength={24} accessibilityLabel="Username" />
            <Text style={u.label}>Birth year</Text>
            <TextInput value={birth} onChangeText={(v) => setBirth(v.replace(/\D/g, '').slice(0, 4))} placeholder="e.g. 2001" placeholderTextColor={c.mute} keyboardType="number-pad" style={u.input} accessibilityLabel="Birth year" />
            <Text style={u.label}>Country</Text>
            <View style={s.chips}>
              {countries.map((k) => (
                <Pressable key={k.id} onPress={() => setCountry(k.id)} style={[s.chip, country === k.id && s.chipOn]} accessibilityRole="radio" accessibilityState={{ selected: country === k.id }}>
                  <Text style={[s.chipT, country === k.id && { color: '#fff' }]}>{k.label}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={() => setTerms(!terms)} style={s.check} accessibilityRole="checkbox" accessibilityState={{ checked: terms }}>
              <View style={[s.box, terms && { backgroundColor: c.coral, borderColor: c.coral }]}>{terms && <Text style={{ color: '#fff', fontFamily: font.black }}>✓</Text>}</View>
              <Text style={s.checkT}>I accept the Terms, Community Guidelines and Privacy Policy</Text>
            </Pressable>
            <Button label="Start yakking" onPress={finish} style={{ marginTop: 16 }} />
          </>}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: 'center', paddingBottom: 40, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  logoBox: { width: 104, height: 104, borderRadius: 32, backgroundColor: '#FFFFFFE6', alignItems: 'center', justifyContent: 'center' },
  brand: { fontFamily: font.black, fontSize: 44, color: '#fff', letterSpacing: -1, marginTop: 12 },
  tag: { fontFamily: font.medium, fontSize: 16, color: '#fff' },
  body: { padding: 20, gap: 0, maxWidth: 480, width: '100%', alignSelf: 'center' },
  h: { fontFamily: font.bold, fontSize: 22, color: c.ink, marginBottom: 14 },
  p: { fontFamily: font.regular, fontSize: 15, color: c.mute, marginBottom: 12 },
  phoneRow: { flexDirection: 'row', gap: 8 },
  cc: { borderWidth: 1, borderColor: c.line, backgroundColor: c.card, borderRadius: 16, paddingHorizontal: 14, justifyContent: 'center' },
  ccT: { fontFamily: font.medium, fontSize: 16, color: c.ink },
  or: { fontFamily: font.regular, color: c.mute, textAlign: 'center', marginVertical: 16 },
  social: { flexDirection: 'row', gap: 10 },
  socialB: { flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 999, borderWidth: 1, borderColor: c.line, backgroundColor: c.card },
  socialT: { fontFamily: font.bold, fontSize: 15, color: c.ink },
  fine: { fontFamily: font.regular, fontSize: 13, color: c.mute, textAlign: 'center', marginTop: 16, lineHeight: 18 },
  code: { fontSize: 26, letterSpacing: 10, textAlign: 'center', fontFamily: font.bold },
  link: { alignSelf: 'center', padding: 12 },
  linkT: { fontFamily: font.medium, color: c.coralDeep },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, minHeight: 40, justifyContent: 'center', borderRadius: 999, backgroundColor: c.card, borderWidth: 1, borderColor: c.line },
  chipOn: { backgroundColor: c.ink, borderColor: c.ink },
  chipT: { fontFamily: font.medium, fontSize: 15, color: c.ink },
  check: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 18 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: c.line, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card },
  checkT: { flex: 1, fontFamily: font.regular, fontSize: 14, color: c.ink },
});
