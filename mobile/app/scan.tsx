import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scanSignboard, type ScanResult } from '../src/lib/api';
import { STATIONS } from '../src/data/stations';
import { t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';

export default function Scan() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [lang, setLang] = useState<Language>('en');
  const [stationId, setStationId] = useState('civil-court');
  const [destination, setDestination] = useState('lift-1');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { AsyncStorage.getItem('drishti_lang').then((v) => { if (v === 'mr' || v === 'hi' || v === 'en') setLang(v); }); }, []);
  useEffect(() => { if (!permission?.granted) requestPermission(); }, [permission]);

  const send = async (uri: string) => {
    setBusy(true); setError(''); setResult(null);
    try {
      const r = await scanSignboard({ imageUri: uri, stationId, language: lang, destination });
      setResult(r);
      const spoken = [r.explanation, ...(r.route?.steps ?? [])].join(' ');
      speak(spoken, lang);
    } catch (e) {
      const msg = e instanceof Error ? e.message : t('noService', lang);
      setError(msg);
      speak(t('noService', lang), lang);
    } finally { setBusy(false); }
  };

  const takePhoto = async () => {
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
    if (photo?.uri) send(photo.uri);
  };
  const pickPhoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!r.canceled && r.assets[0]?.uri) send(r.assets[0].uri);
  };

  return (
    <SafeAreaView style={styles.wrap}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
        <Text style={styles.title}>{t('scan', lang)}</Text>
        <Text style={styles.label}>{t('station', lang)}</Text>
        <View style={styles.chips}>{STATIONS.map((s) => (
          <Pressable key={s.id} onPress={() => setStationId(s.id)} style={[styles.chip, stationId === s.id && styles.chipOn]}><Text style={[styles.chipText, stationId === s.id && styles.chipTextOn]}>{s.name}</Text></Pressable>
        ))}</View>
        <Text style={styles.label}>{t('whereTo', lang)}</Text>
        <View style={styles.chips}>{(['lift-1', 'entry-2', 'platform-1', 'toilet-1', 'help-1'] as const).map((d) => (
          <Pressable key={d} onPress={() => setDestination(d)} style={[styles.chip, destination === d && styles.chipOn]}><Text style={[styles.chipText, destination === d && styles.chipTextOn]}>{d.replace('-1', '').replace('-2', ' 2')}</Text></Pressable>
        ))}</View>
        {permission?.granted ? (
          <CameraView ref={cameraRef} style={styles.camera} facing="back" />
        ) : (<Text style={styles.info}>Camera permission is needed to read signboards.</Text>)}
        <Pressable onPress={takePhoto} disabled={busy} style={[styles.big, busy && styles.dim]}><Text style={styles.bigText}>{busy ? t('analysing', lang) : `📷 ${t('takePhoto', lang)}`}</Text></Pressable>
        <Pressable onPress={pickPhoto} disabled={busy} style={[styles.big, { backgroundColor: '#334155' }]}><Text style={styles.bigText}>🖼️ {t('choosePhoto', lang)}</Text></Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {result ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📍 {result.location ? result.location.nodeName : '—'}</Text>
            <Text style={styles.body}>{result.explanation}</Text>
            <Text style={styles.body}>Board: {result.signboard.text || '—'}</Text>
            {result.route ? (<>
              <Text style={styles.cardTitle}>➡️ {result.route.destinationName} ({result.route.totalSteps} steps)</Text>
              {result.route.steps.map((s, i) => (<Text key={i} style={styles.step}>{i + 1}. {s}</Text>))}
            </>) : null}
            <Pressable onPress={() => speak([result.explanation, ...(result.route?.steps ?? [])].join(' '), lang)} style={styles.speakBtn}><Text style={styles.bigText}>🔊 {t('speakAgain', lang)}</Text></Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20 },
  back: { paddingVertical: 12 }, backText: { fontSize: 22, fontWeight: '700', color: '#0B3D91' },
  title: { fontSize: 32, fontWeight: '900', color: '#0B3D91', marginBottom: 12 },
  label: { fontSize: 20, fontWeight: '700', marginTop: 12, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 2, borderColor: '#0B3D91', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10 },
  chipOn: { backgroundColor: '#0B3D91' }, chipText: { fontSize: 18, fontWeight: '700', color: '#0B3D91' }, chipTextOn: { color: '#fff' },
  camera: { height: 300, borderRadius: 20, marginTop: 16, overflow: 'hidden' },
  info: { fontSize: 20, marginTop: 16 },
  big: { backgroundColor: '#0B3D91', borderRadius: 20, paddingVertical: 22, alignItems: 'center', marginTop: 16 },
  dim: { opacity: 0.6 }, bigText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  error: { color: '#DC2626', fontSize: 20, marginTop: 16 },
  card: { backgroundColor: '#EFF6FF', borderRadius: 20, padding: 18, marginTop: 16, marginBottom: 24 },
  cardTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  body: { fontSize: 20, lineHeight: 28, marginBottom: 8 },
  step: { fontSize: 20, lineHeight: 28, marginBottom: 6 },
  speakBtn: { backgroundColor: '#065F46', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
});
