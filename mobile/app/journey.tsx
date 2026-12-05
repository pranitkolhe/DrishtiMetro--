import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../src/components/BottomTabs';
import { ALL_JOURNEY_STATIONS } from '../src/data/stations';
import { planJourney, type JourneyResult } from '../src/lib/api';
import { t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';
import { theme } from '../src/lib/theme';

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
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
        <Text style={styles.headerApp}>{t('appName', lang)}</Text>
        <Text style={styles.headerTitle}>{t('journey', lang)}</Text>
        <Text style={styles.headerSub}>{t('journeySub', lang)}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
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
        <BottomTabs current="journey" lang={lang} />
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
  row: { marginBottom: 8 },
  chip: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.navy, borderRadius: theme.radius.pill, paddingHorizontal: 16, paddingVertical: 10, marginRight: 8, minHeight: 48, justifyContent: 'center' },
  chipOn: { backgroundColor: theme.colors.navy }, chipText: { fontSize: 18, fontWeight: '700', color: theme.colors.navy }, chipTextOn: { color: theme.colors.white },
  big: { backgroundColor: theme.colors.blue, borderRadius: 20, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', marginTop: 16, minHeight: 64 },
  dim: { opacity: 0.6 }, bigText: { color: theme.colors.white, fontSize: 24, fontWeight: '800' },
  error: { color: theme.colors.red, backgroundColor: theme.colors.redSoft, fontSize: 20, marginTop: 16, padding: 12, borderRadius: 14 },
  card: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 20, padding: 18, marginTop: 16, marginBottom: 8, shadowColor: '#0B1220', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 24, fontWeight: '800', color: theme.colors.navy, marginBottom: 8 },
  body: { fontSize: 20, lineHeight: 28, color: theme.colors.text, marginBottom: 8 },
  speakBtn: { backgroundColor: theme.colors.blue, borderRadius: 16, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 8, minHeight: 64 },
});
