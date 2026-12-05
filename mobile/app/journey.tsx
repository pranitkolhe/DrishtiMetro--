import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ALL_JOURNEY_STATIONS } from '../src/data/stations';
import { planJourney, type JourneyResult } from '../src/lib/api';
import { t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';

export default function Journey() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>('en');
  const [from, setFrom] = useState('Civil Court');
  const [to, setTo] = useState('Swargate');
  const [result, setResult] = useState<JourneyResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { AsyncStorage.getItem('drishti_lang').then((v) => { if (v === 'mr' || v === 'hi' || v === 'en') setLang(v); }); }, []);

  const find = async () => {
    if (from === to) return;
    setBusy(true); setError('');
    try {
      const r = await planJourney({ fromStationId: from, toStationId: to, language: lang });
      setResult(r); speak(r.summary, lang);
    } catch (e) { setError(e instanceof Error ? e.message : t('noService', lang)); } finally { setBusy(false); }
  };

  const picker = (label: string, value: string, set: (v: string) => void) => (
    <View>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
        {ALL_JOURNEY_STATIONS.map((s) => (
          <Pressable key={s} onPress={() => set(s)} style={[styles.chip, value === s && styles.chipOn]}><Text style={[styles.chipText, value === s && styles.chipTextOn]}>{s}</Text></Pressable>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.wrap}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
        <Text style={styles.title}>{t('journey', lang)}</Text>
        {picker(t('from', lang), from, setFrom)}
        {picker(t('to', lang), to, setTo)}
        <Pressable onPress={find} disabled={busy} style={[styles.big, busy && styles.dim]}><Text style={styles.bigText}>🚇 {t('findRoute', lang)}</Text></Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {result ? (<View style={styles.card}>
          <Text style={styles.cardTitle}>{result.from} ➡️ {result.to}</Text>
          <Text style={styles.body}>{result.summary}</Text>
          <Text style={styles.body}>Line: {result.line}{result.changeAt ? ` • ${t('changeAt', lang)} ${result.changeAt} (${result.secondLine})` : ` • ${t('direct', lang)}`}</Text>
          <Text style={styles.body}>{result.stops} {t('stops', lang)} • {result.minutes} {t('minutes', lang)} • {t('fareEstimate', lang)}: ₹{result.fareRs}</Text>
          <Pressable onPress={() => speak(result.summary, lang)} style={styles.speakBtn}><Text style={styles.bigText}>🔊 {t('speakAgain', lang)}</Text></Pressable>
        </View>) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20 },
  back: { paddingVertical: 12 }, backText: { fontSize: 22, fontWeight: '700', color: '#0B3D91' },
  title: { fontSize: 32, fontWeight: '900', color: '#0B3D91', marginBottom: 12 },
  label: { fontSize: 20, fontWeight: '700', marginTop: 12, marginBottom: 8 },
  row: { marginBottom: 8 },
  chip: { borderWidth: 2, borderColor: '#0B3D91', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, marginRight: 8 },
  chipOn: { backgroundColor: '#0B3D91' }, chipText: { fontSize: 18, fontWeight: '700', color: '#0B3D91' }, chipTextOn: { color: '#fff' },
  big: { backgroundColor: '#B45309', borderRadius: 20, paddingVertical: 20, alignItems: 'center', marginTop: 16 },
  dim: { opacity: 0.6 }, bigText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  error: { color: '#DC2626', fontSize: 20, marginTop: 16 },
  card: { backgroundColor: '#FFFBEB', borderRadius: 20, padding: 18, marginTop: 16, marginBottom: 24 },
  cardTitle: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  body: { fontSize: 20, lineHeight: 28, marginBottom: 8 },
  speakBtn: { backgroundColor: '#065F46', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
});
