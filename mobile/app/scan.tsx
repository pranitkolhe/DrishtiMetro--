import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../src/components/BottomTabs';
import { scanSignboard, type ScanResult } from '../src/lib/api';
import { STATIONS } from '../src/data/stations';
import { t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';
import { theme } from '../src/lib/theme';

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
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
        <Text style={styles.headerApp}>{t('appName', lang)}</Text>
        <Text style={styles.headerTitle}>{t('scan', lang)}</Text>
        <Text style={styles.headerSub}>{t('scanSub', lang)}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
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
        <Pressable onPress={pickPhoto} disabled={busy} style={[styles.secondary, busy && styles.dim]}><Text style={styles.secondaryText}>🖼️ {t('choosePhoto', lang)}</Text></Pressable>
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
        <BottomTabs current="scan" lang={lang} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.colors.bg },
  header: { backgroundColor: theme.colors.navy, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  back: { paddingVertical: 8 }, backText: { fontSize: 22, fontWeight: '700', color: theme.colors.white },
  headerApp: { color: '#DBEAFE', fontSize: 18, fontWeight: '800', marginTop: 4 },
  headerTitle: { color: theme.colors.white, fontSize: theme.font.title, fontWeight: '900', marginTop: 2 },
  headerSub: { color: '#DBEAFE', fontSize: 20, lineHeight: 26, marginTop: 6 },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  label: { fontSize: 20, fontWeight: '700', color: theme.colors.navy, marginTop: 12, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.navy, borderRadius: theme.radius.pill, paddingHorizontal: 16, paddingVertical: 10, minHeight: 48, justifyContent: 'center' },
  chipOn: { backgroundColor: theme.colors.navy }, chipText: { fontSize: 18, fontWeight: '700', color: theme.colors.navy }, chipTextOn: { color: theme.colors.white },
  camera: { height: 300, borderRadius: 20, borderWidth: 2, borderColor: theme.colors.navy, marginTop: 16, overflow: 'hidden' },
  info: { fontSize: 20, color: theme.colors.muted, marginTop: 16 },
  big: { backgroundColor: theme.colors.blue, borderRadius: 20, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', marginTop: 16, minHeight: 64 },
  secondary: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.navy, borderRadius: 20, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', marginTop: 16, minHeight: 64 },
  dim: { opacity: 0.6 }, bigText: { color: theme.colors.white, fontSize: 24, fontWeight: '800' },
  secondaryText: { color: theme.colors.navy, fontSize: 24, fontWeight: '800' },
  error: { color: theme.colors.red, backgroundColor: theme.colors.redSoft, fontSize: 20, marginTop: 16, padding: 12, borderRadius: 14 },
  card: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 20, padding: 18, marginTop: 16, marginBottom: 8, shadowColor: '#0B1220', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 22, fontWeight: '800', color: theme.colors.navy, marginBottom: 8 },
  body: { fontSize: 20, lineHeight: 28, color: theme.colors.text, marginBottom: 8 },
  step: { fontSize: 20, lineHeight: 28, color: theme.colors.text, marginBottom: 6 },
  speakBtn: { backgroundColor: theme.colors.blue, borderRadius: 16, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 8, minHeight: 64 },
});
