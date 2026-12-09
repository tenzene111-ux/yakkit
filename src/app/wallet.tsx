import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { Coin, Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Card, H, Header, Seg, Small, u } from '@/components/ui';
import { CountUp, tap } from '@/components/fx';
import { coinPackages, HOST_SHARE, MIN_WITHDRAW_NU } from '@/data/seed';
import { nu, useApp } from '@/store';
import { ago, c, fmt, font } from '@/theme';

const kindIcon: Record<string, [string, string]> = { purchase: ['plus', c.mint], bonus: ['gift', c.sun], gift_sent: ['gift', c.coral], earning: ['star', c.mint], withdrawal: ['wallet', c.ink] };

export default function Wallet() {
  const coins = useApp((s) => s.coins);
  const earnings = useApp((s) => s.earningsNu);
  const ledger = useApp((s) => s.ledger);
  const withdrawals = useApp((s) => s.withdrawals);
  const host = useApp((s) => s.host.status);
  const [pick, setPick] = useState(coinPackages[1].id);
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'coins' | 'earnings'>(params.tab === 'earnings' ? 'earnings' : 'coins');
  const [wOpen, setWOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const pkg = coinPackages.find((p) => p.id === pick)!;
  const coinRows = ledger.filter((l) => l.coins != null);
  const nuRows = ledger.filter((l) => l.nu != null && l.kind !== 'purchase');

  const withdraw = () => {
    const err = useApp.getState().requestWithdrawal(Number(amount));
    if (err) { toast(err); return; }
    setWOpen(false); setAmount(''); toast('Withdrawal requested. We review it within 3 working days.');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <Header title="Wallet" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Seg items={[{ key: 'coins', label: 'Coins' }, { key: 'earnings', label: 'Host earnings' }]} value={tab} onChange={setTab} />
        {tab === 'coins' ? <>
          <LinearGradient colors={[c.ink, '#3A1F17']} style={s.bal}>
            <Text style={s.balL}>Coin balance</Text>
            <View style={s.balRow}><Coin size={34} /><CountUp value={coins} style={s.balN} /></View>
            <Text style={s.balS}>Coins are for gifts and features in YAKKIT. They can't be cashed out.</Text>
          </LinearGradient>
          <H>Recharge</H>
          <View style={s.pkgs}>
            {coinPackages.map((p) => (
              <Pressable key={p.id} onPress={() => setPick(p.id)} style={[s.pkg, pick === p.id && s.pkgOn]} accessibilityRole="radio" accessibilityState={{ selected: pick === p.id }}>
                <View style={s.pkgTop}><Coin size={20} /><Text style={s.pkgN}>{p.coins.toLocaleString('en-US')}</Text></View>
                {p.bonus > 0 ? <Text style={s.bonus}>+{p.bonus} bonus</Text> : <Text style={[s.bonus, { color: 'transparent' }]}>.</Text>}
                <Text style={s.price}>{nu(p.nu)}</Text>
              </Pressable>
            ))}
          </View>
          <Button label={`Buy ${(pkg.coins + pkg.bonus).toLocaleString('en-US')} coins for ${nu(pkg.nu)}`} onPress={() => { tap('success'); useApp.getState().buyPackage(pick); toast('Demo purchase added'); }} style={{ marginTop: 14 }} />
          <Small style={{ marginTop: 8, textAlign: 'center' }}>Demo: no money is charged. Real purchases will go through the App Store, Google Play or an approved local payment provider.</Small>
          <H>History</H>
          {coinRows.map((l) => <LedgerRow key={l.id} icon={kindIcon[l.kind]} note={l.note} t={l.t} value={`${l.coins! > 0 ? '+' : ''}${fmt(l.coins!)}`} pos={l.coins! > 0} />)}
        </> : <>
          <LinearGradient colors={[c.mint, '#1A9B7E']} style={s.bal}>
            <Text style={s.balL}>Available earnings</Text>
            <CountUp value={earnings} format={(n) => nu(Math.round(n * 100) / 100)} style={s.balN} />
            <Text style={s.balS}>Hosts earn {HOST_SHARE * 100}% of the coin value of gifts they receive (illustrative rate). Minimum withdrawal {nu(MIN_WITHDRAW_NU)}.</Text>
          </LinearGradient>
          {host === 'approved'
            ? <Button label="Withdraw" kind="dark" onPress={() => setWOpen(true)} style={{ marginTop: 14 }} />
            : <Card style={{ marginTop: 14 }}><Text style={s.cardT}>Become a host to earn from gifts.</Text><Button label="Open Host Centre" onPress={() => router.push('/host')} style={{ marginTop: 10 }} /></Card>}
          {withdrawals.length > 0 && <>
            <H>Withdrawal requests</H>
            {withdrawals.map((w) => <LedgerRow key={w.id} icon={['wallet', c.ink]} note={`Status: ${w.status === 'pending' ? 'under review' : w.status}`} t={w.t} value={nu(w.nu)} />)}
          </>}
          <H>Earnings history</H>
          {nuRows.length ? nuRows.map((l) => <LedgerRow key={l.id} icon={kindIcon[l.kind]} note={l.note} t={l.t} value={`${l.nu! > 0 ? '+' : ''}${nu(l.nu!)}`} pos={l.nu! > 0} />)
            : <Small>No earnings yet. Go live and receive gifts to start earning.</Small>}
        </>}
      </ScrollView>
      <Sheet open={wOpen} onClose={() => setWOpen(false)} title="Withdraw earnings">
        <Small>Available: {nu(earnings)}. Payouts go to your verified bank account after review.</Small>
        <Text style={u.label}>Amount (Nu)</Text>
        <TextInput value={amount} onChangeText={(v) => setAmount(v.replace(/[^\d.]/g, ''))} keyboardType="decimal-pad" placeholder={String(MIN_WITHDRAW_NU)} placeholderTextColor={c.mute} style={u.input} accessibilityLabel="Amount in ngultrum" />
        <Button label="Request withdrawal" onPress={withdraw} style={{ marginTop: 14, marginBottom: 6 }} />
      </Sheet>
    </View>
  );
}

function LedgerRow({ icon, note, t, value, pos }: { icon: [string, string]; note: string; t: number; value: string; pos?: boolean }) {
  return (
    <View style={s.row}>
      <View style={[s.rowIcon, { backgroundColor: icon[1] + '22' }]}><Icon name={icon[0]} size={18} color={icon[1]} /></View>
      <View style={{ flex: 1 }}><Text style={s.rowT} numberOfLines={2}>{note}</Text><Text style={s.rowS}>{ago(t)} ago</Text></View>
      <Text style={[s.rowV, pos && { color: '#15936F' }]}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  bal: { borderRadius: 26, padding: 20, marginTop: 16, gap: 6 },
  balL: { fontFamily: font.medium, color: '#FFFFFFCC', fontSize: 14 },
  balRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  balN: { fontFamily: font.black, color: '#fff', fontSize: 40, letterSpacing: -1 },
  balS: { fontFamily: font.regular, color: '#FFFFFFCC', fontSize: 13, lineHeight: 18 },
  pkgs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pkg: { width: '48%', flexGrow: 1, backgroundColor: c.card, borderRadius: 20, borderWidth: 2, borderColor: c.line, padding: 14 },
  pkgOn: { borderColor: c.coral, backgroundColor: '#FFF1EB' },
  pkgTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pkgN: { fontFamily: font.black, fontSize: 22, color: c.ink },
  bonus: { fontFamily: font.medium, fontSize: 13, color: c.mint, marginTop: 2 },
  price: { fontFamily: font.bold, fontSize: 15, color: c.coralDeep, marginTop: 6 },
  cardT: { fontFamily: font.medium, fontSize: 15, color: c.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line },
  rowIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowT: { fontFamily: font.medium, fontSize: 15, color: c.ink },
  rowS: { fontFamily: font.regular, fontSize: 12, color: c.mute },
  rowV: { fontFamily: font.bold, fontSize: 15, color: c.ink },
});
