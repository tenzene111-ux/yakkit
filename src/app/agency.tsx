import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { toast } from '@/components/Toast';
import { Card, H, Header, Small, u } from '@/components/ui';
import { creators } from '@/data/seed';
import { nu, useApp } from '@/store';
import { c, font } from '@/theme';

// Sample agency data for the preview. Real numbers come from the backend's earnings and commission records.
const demoHosts = [['karma', 38.5, 41200], ['pema', 31.0, 28650], ['tashi', 22.5, 9100]] as const;

export default function Agency() {
  const agency = useApp((s) => s.agency);
  const guest = useApp((s) => s.guest);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const apply = () => {
    if (guest) { toast('Create an account to apply'); return; }
    if (!name.trim() || !contact.trim()) { toast('Add the agency name and a contact'); return; }
    useApp.getState().applyAgency(name.trim()); toast('Agency application sent');
  };
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <Header title="Agency Centre" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Card dark>
          <Text style={s.bigW}>{agency.status === 'pending' ? `${agency.name}: under review` : 'Run a YAKKIT agency'}</Text>
          <Text style={s.pW}>Agencies recruit and support hosts. Commission is a share of real gift revenue from your hosts' activity, never a reward for sign-ups alone.</Text>
        </Card>
        {agency.status === 'none' ? <>
          <H>Apply as an agency</H>
          <Text style={u.label}>Agency or business name</Text>
          <TextInput value={name} onChangeText={setName} style={u.input} placeholder="Registered business name" placeholderTextColor={c.mute} accessibilityLabel="Agency name" />
          <Text style={u.label}>Contact phone or email</Text>
          <TextInput value={contact} onChangeText={setContact} style={u.input} placeholder="How we reach you" placeholderTextColor={c.mute} accessibilityLabel="Contact" />
          <Small style={{ marginTop: 6 }}>We verify the business licence and owner identity before approval.</Small>
          <Button label="Submit application" onPress={apply} style={{ marginTop: 16 }} />
        </> : <Small style={{ marginTop: 12 }}>We'll contact you after checking your business details. Below is a preview of the agency dashboard.</Small>}
        <H>Dashboard preview</H>
        <View style={s.stats}>
          {[['Hosts', '3'], ['Live hours', '92'], ['Commission', nu(7895)]].map(([l, v]) => (
            <View key={l} style={s.stat}><Text style={s.statN} numberOfLines={1} adjustsFontSizeToFit>{v}</Text><Text style={s.statL}>{l}</Text></View>
          ))}
        </View>
        <Card style={{ marginTop: 12, paddingVertical: 6 }}>
          {demoHosts.map(([id, hours, gifts]) => (
            <View key={id} style={s.row}>
              <Avatar id={id} size={36} />
              <View style={{ flex: 1 }}><Text style={s.name}>{creators[id].name}</Text><Text style={s.sub}>{hours} live hours this month</Text></View>
              <Text style={s.val}>{gifts.toLocaleString('en-US')} coins</Text>
            </View>
          ))}
        </Card>
        <Small style={{ marginTop: 8 }}>Sample data. Commission rates and rules will be published in the agency agreement.</Small>
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  bigW: { fontFamily: font.black, fontSize: 22, color: '#fff' },
  pW: { fontFamily: font.regular, fontSize: 15, color: c.creamMute, marginTop: 6, lineHeight: 21 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: c.card, borderRadius: 18, borderWidth: 1, borderColor: c.line, padding: 12 },
  statN: { fontFamily: font.black, fontSize: 18, color: c.ink },
  statL: { fontFamily: font.regular, fontSize: 12, color: c.mute },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  name: { fontFamily: font.medium, fontSize: 15, color: c.ink },
  sub: { fontFamily: font.regular, fontSize: 12, color: c.mute },
  val: { fontFamily: font.bold, fontSize: 14, color: c.ink },
});
