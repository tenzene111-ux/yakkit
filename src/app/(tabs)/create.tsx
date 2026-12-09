import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Scene } from '@/components/Scene';
import { toast } from '@/components/Toast';
import { VideoClip } from '@/components/VideoClip';
import { SceneKind } from '@/data/seed';
import { useApp } from '@/store';
import { c, font } from '@/theme';

const scenes: SceneKind[] = ['sunset', 'bounce', 'waves', 'city', 'confetti'];

export default function Create() {
  const insets = useSafeAreaInsets();
  const [video, setVideo] = useState<string | null>(null);
  const [scene, setScene] = useState<SceneKind>('sunset');
  const [caption, setCaption] = useState('');
  const [tags, setTags] = useState('');

  const pickVideo = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], allowsEditing: true, quality: 1, videoMaxDuration: 180 });
    if (!r.canceled && r.assets[0]) setVideo(r.assets[0].uri);
  };
  const publish = () => {
    if (!caption.trim() && !video) { toast('Add a caption or a video'); return; }
    useApp.getState().addPost({ caption: caption.trim() || 'My first YAKKIT', tags: tags.split(/[\s,#]+/).filter(Boolean).slice(0, 5), scene, videoUri: video ?? undefined });
    setVideo(null); setCaption(''); setTags('');
    toast('Posted!');
    router.navigate('/');
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.paper }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 28 }} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>New post</Text>
      <View style={s.row}>
        <Pressable onPress={pickVideo} style={s.preview} accessibilityLabel="Choose a video">
          {video ? <VideoClip uri={video} active /> : <Scene kind={scene} />}
          <View style={s.pickBadge}><Icon name="video" size={18} color="#fff" /><Text style={s.pickT}>{video ? 'Change' : 'Choose video'}</Text></View>
        </Pressable>
        <View style={{ flex: 1, gap: 10 }}>
          <Text style={s.label}>{video ? 'Your video' : 'Or use a sample scene'}</Text>
          {video ? <Button label="Remove video" kind="soft" onPress={() => setVideo(null)} /> : (
            <View style={s.scenes}>
              {scenes.map((k) => (
                <Pressable key={k} onPress={() => setScene(k)} style={[s.thumb, scene === k && s.thumbOn]} accessibilityLabel={`${k} scene`} accessibilityState={{ selected: scene === k }}>
                  <Scene kind={k} active={false} />
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </View>
      <Text style={s.label}>Caption</Text>
      <TextInput value={caption} onChangeText={setCaption} placeholder="What's happening?" placeholderTextColor={c.mute} style={[s.input, { minHeight: 80 }]} multiline maxLength={150} accessibilityLabel="Caption" />
      <Text style={s.label}>Hashtags</Text>
      <TextInput value={tags} onChangeText={setTags} placeholder="funny firstpost" placeholderTextColor={c.mute} style={s.input} autoCapitalize="none" accessibilityLabel="Hashtags" />
      <Button label="Post to YAKKIT" onPress={publish} style={{ marginTop: 18 }} />
      <Text style={s.note}>Posts are kept on this device for now. Once the backend is connected they upload for everyone to see.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: font.black, fontSize: 34, color: c.ink, letterSpacing: -0.6, marginBottom: 14 },
  row: { flexDirection: 'row', gap: 14, marginBottom: 6 },
  preview: { width: 150, aspectRatio: 9 / 16, borderRadius: 22, overflow: 'hidden', backgroundColor: '#000' },
  pickBadge: { position: 'absolute', left: 8, right: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#000000A6', borderRadius: 999, paddingVertical: 8 },
  pickT: { fontFamily: font.bold, color: '#fff', fontSize: 13 },
  scenes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumb: { width: 52, height: 72, borderRadius: 12, overflow: 'hidden', borderWidth: 3, borderColor: 'transparent' },
  thumbOn: { borderColor: c.coral },
  label: { fontFamily: font.medium, color: c.mute, fontSize: 14, marginTop: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: c.line, backgroundColor: c.card, borderRadius: 16, padding: 14, fontSize: 16, fontFamily: font.regular, color: c.ink, textAlignVertical: 'top' },
  note: { fontFamily: font.regular, color: c.mute, fontSize: 13, marginTop: 12, textAlign: 'center' },
});
