import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { toast } from '@/components/Toast';
import { Card, H, Header, Small, u } from '@/components/ui';
import { tap } from '@/components/fx';
import { creators, HOST_SHARE } from '@/data/seed';
import { nu, useApp } from '@/store';
import { c, fmt, font } from '@/theme';

const week = [['Mon', 42], ['Tue', 65], ['Wed', 30], ['Thu', 88], ['Fri', 120], ['Sat', 150], ['Sun', 96]] as const;
const ranking = ['karma', 'pema', 'dechen', 'tashi'];

export default function HostCentre() {
  const host = useApp((s) => s.host);
  const me = useApp((s) => s.me);
  const guest = useApp((s) => s.guest);
  const earnings = useApp((s) => s.earningsNu);
  const earned = useApp((s) => s.ledger.filter((l) => l.kind === 'earning').reduce((a, l) => a + (l.nu ?? 0), 0));
  const [name, setName] = useState('');
  const [idType, setIdType] = useState<'CID' | 'Passport'>('CID');
  const [agency, setAgency] = useState('');
  const [agree, setAgree] = useState(false);
  const age = me.birthYear ? new Date().getFullYear() - me.birthYear : 0;

  const apply = () => {
    if (guest) { toast('Create an account to apply'); return; }
    if (!name.trim()) { toast('Enter your full legal name'); return; }
    if (age < 18) { toast('Hosts must be 18 or older'); return; }
    if (!agree) { toast('Please accept the host terms'); return; }
    useApp.getState().applyHost(name.trim(), agency.trim() || undefined);
    toast('Application sent');
  };
  const max = Math.max(...week.map((w) => w[1]));

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <Header title="Host Centre" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        {host.status === 'none' && <>
          <Card dark>
            <Text style={s.bigW}>Become a YAKKIT host</Text>
            <Text style={s.pW}>Go live, grow your audience and earn {HOST_SHARE * 100}% of the value of gifts you receive (illustrative rate). Hosts must be 18+ and verified.</Text>
          </Card>
          <H>Apply</H>
          <Text style={u.label}>Full legal name</Text>
          <TextInput value={name} onChangeText={setName} placeholder="As on your ID" placeholderTextColor={c.mute} style={u.input} accessibilityLabel="Full legal name" />
          <Text style={u.label}>ID type</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['CID', 'Passport'] as const).map((k) => (
              <Pressable key={k} onPress={() => setIdType(k)} style={[s.chip, idType === k && s.chipOn]} accessibilityRole="radio" accessibilityState={{ selected: idType === k }}>
                <Text style={[s.chipT, idType === k && { color: '#fff' }]}>{k === 'CID' ? 'Citizenship ID (CID)' : 'Passport'}</Text>
              </Pressable>
            ))}
          </View>
          <Small style={{ marginTop: 6 }}>You'll upload a photo of your ID once verification is connected. Your age from sign-up: {age || 'not set'}.</Small>
          <Text style={u.label}>Agency code (optional)</Text>
          <TextInput value={agency} onChangeText={setAgency} placeholder="e.g. THUNDER01" placeholderTextColor={c.mute} autoCapitalize="characters" style={u.input} accessibilityLabel="Agency code" />
          <Pressable onPress={() => setAgree(!agree)} style={s.check} accessibilityRole="checkbox" accessibilityState={{ checked: agree }}>
            <View style={[s.box, agree && { backgroundColor: c.coral, borderColor: c.coral }]}>{agree && <Text style={{ color: '#fff', fontFamily: font.black }}>✓</Text>}</View>
            <Text style={s.checkT}>I agree to the Host Terms and Community Guidelines</Text>
          </Pressable>
          <Button label="Submit application" onPress={apply} style={{ marginTop: 16 }} />
        </>}

        {host.status === 'pending' && <Card>
          <View style={s.pendIcon}><Icon name="shield" color={c.coral} size={28} /></View>
          <Text style={s.big}>Application under review</Text>
          <Text style={s.p}>We check your identity and eligibility{host.agency ? ` and confirm with agency ${host.agency}` : ''}. This usually takes 1 to 3 days.</Text>
          <Button label="Approve now (demo)" kind="soft" onPress={() => { tap('success'); useApp.getState().approveHostDemo(); toast('You are now a host!'); }} style={{ marginTop: 14 }} />
        </Card>}

        {host.status === 'approved' && <>
          <View style={s.top}>
            <Avatar id="me" size={64} />
            <View style={{ flex: 1 }}>
              <Text style={s.big}>{me.name}</Text>
              <View style={s.badge}><Icon name="star" size={14} color={c.ink} fill={c.sun} /><Text style={s.badgeT}>Verified host · Level 1</Text></View>
            </View>
          </View>
          <Button label="Go live now" onPress={() => router.push('/live/host')} style={{ marginTop: 14 }} />
          <View style={s.stats}>
            {[['Live hours', (host.liveMinutes / 60).toFixed(1)], ['Gift earnings', nu(earned)], ['Available', nu(earnings)]].map(([l, v]) => (
              <View key={l} style={s.stat}><Text style={s.statN} numberOfLines={1} adjustsFontSizeToFit>{v}</Text><Text style={s.statL}>{l}</Text></View>
            ))}
          </View>
          <Button label="Withdraw earnings" kind="dark" onPress={() => router.push('/wallet?tab=earnings')} style={{ marginTop: 12 }} />
          <H>Audience this week</H>
          <Card>
            <View style={s.chart}>
              {week.map(([d, v]) => (
                <View key={d} style={s.col}>
                  <Text style={s.colV}>{v}</Text>
                  <View style={[s.bar, { height: `${(v / max) * 100}%` }]} />
                  <Text style={s.colL}>{d}</Text>
                </View>
              ))}
            </View>
            <Small style={{ marginTop: 8 }}>Peak viewers per day (sample numbers until streaming is connected).</Small>
          </Card>
          <H>Top hosts in Bhutan</H>
          <Card style={{ paddingVertical: 6 }}>
            {ranking.map((id, i) => (
              <Pressable key={id} onPress={() => router.push(`/user/${id}`)} style={s.rank}>
                <Text style={[s.rankN, i === 0 && { color: c.coral }]}>{i + 1}</Text>
                <Avatar id={id} size={36} />
                <Text style={s.rankName}>{creators[id].name}</Text>
                <Text style={s.rankV}>{fmt(creators[id].followers)}</Text>
              </Pressable>
            ))}
          </Card>
          <H>Policy notices</H>
          <Small>Keep your streams within the Community Guidelines. No dangerous acts, harassment, or content involving minors. Gifts obtained by fraud are reversed. Earnings are paid only after review.</Small>
        </>}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  bigW: { fontFamily: font.black, fontSize: 24, color: '#fff' },
  pW: { fontFamily: font.regular, fontSize: 15, color: c.creamMute, marginTop: 6, lineHeight: 21 },
  big: { fontFamily: font.black, fontSize: 22, color: c.ink },
  p: { fontFamily: font.regular, fontSize: 15, color: c.mute, marginTop: 6, lineHeight: 21 },
  chip: { paddingHorizontal: 14, minHeight: 40, justifyContent: 'center', borderRadius: 999, backgroundColor: c.card, borderWidth: 1, borderColor: c.line },
  chipOn: { backgroundColor: c.ink, borderColor: c.ink },
  chipT: { fontFamily: font.medium, fontSize: 14, color: c.ink },
  check: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 18 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: c.line, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card },
  checkT: { flex: 1, fontFamily: font.regular, fontSize: 14, color: c.ink },
  pendIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: '#FFE9E1', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF3D1', alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, marginTop: 4 },
  badgeT: { fontFamily: font.medium, fontSize: 13, color: c.ink },
  stats: { flexDirection: 'row', gap: 8, marginTop: 14 },
  stat: { flex: 1, backgroundColor: c.card, borderRadius: 18, borderWidth: 1, borderColor: c.line, padding: 12 },
  statN: { fontFamily: font.black, fontSize: 18, color: c.ink },
  statL: { fontFamily: font.regular, fontSize: 12, color: c.mute },
  chart: { flexDirection: 'row', height: 160, alignItems: 'flex-end', gap: 8 },
  col: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center', gap: 4 },
  colV: { fontFamily: font.medium, fontSize: 11, color: c.mute },
  bar: { width: '100%', maxWidth: 28, backgroundColor: c.coral, borderRadius: 8, minHeight: 4 },
  colL: { fontFamily: font.medium, fontSize: 12, color: c.ink },
  rank: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  rankN: { fontFamily: font.black, fontSize: 18, color: c.mute, width: 20 },
  rankName: { flex: 1, fontFamily: font.medium, fontSize: 15, color: c.ink },
  rankV: { fontFamily: font.bold, fontSize: 14, color: c.mute },
});
