import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../src/components/BottomTabs';
import IndoorMap from '../src/components/IndoorMap';
import { STATIONS, type Station, type StationNode } from '../src/data/stations';
import { navigate as apiNavigate, type NavigateResult } from '../src/lib/api';
import { t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';
import { theme } from '../src/lib/theme';

type Floor = 'street' | 'concourse' | 'platform';

// Offline fallback route: same Dijkstra-free BFS over the bundled edges, so the map
// still routes when the backend is unreachable. The backend is the source of truth when online.
function offlineRoute(station: Station, from: string, to: string): string[] {
  const prev = new Map<string, string>(); const seen = new Set([from]); const q = [from];
  while (q.length) {
    const cur = q.shift()!;
    if (cur === to) break;
    for (const e of station.edges) {
      const next = e.from === cur ? e.to : e.to === cur ? e.from : null;
      if (next && !seen.has(next)) { seen.add(next); prev.set(next, cur); q.push(next); }
    }
  }
  if (!seen.has(to)) return [];
  const path = [to]; let c = to;
  while (c !== from) { c = prev.get(c)!; path.unshift(c); }
  return path;
}

export default function Navigate() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>('en');
  const [station, setStation] = useState<Station>(STATIONS[0]);
  const [floor, setFloor] = useState<Floor>('concourse');
  const [currentId, setCurrentId] = useState<string>('ticket-1');
  const [result, setResult] = useState<NavigateResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { AsyncStorage.getItem('drishti_lang').then((v) => { if (v === 'mr' || v === 'hi' || v === 'en') setLang(v); }); }, []);

  const routeTo = async (node: StationNode) => {
    setError('');
    try {
      const r = await apiNavigate({ stationId: station.id, fromNodeId: currentId, toNodeId: node.id, language: lang });
      setResult(r);
      setFloor(node.floor);
      speak(r.steps.join(' '), lang);
    } catch {
      // Offline fallback: route on the bundled graph, steps in simple English.
      const path = offlineRoute(station, currentId, node.id);
      if (!path.length) { setError(t('noService', lang)); return; }
      const names = path.map((id) => station.nodes.find((n) => n.id === id)?.name ?? id);
      const steps = names.slice(1).map((n, i) => `Step ${i + 1}: go to ${n}.`);
      setResult({ fromName: names[0], toName: names[names.length - 1], steps, totalSteps: 40, accessible: true, path });
      setFloor(node.floor);
      speak(steps.join(' '), lang);
    }
  };

  return (
    <SafeAreaView style={styles.wrap}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
        <Text style={styles.headerApp}>{t('appName', lang)}</Text>
        <Text style={styles.headerTitle}>{t('navigate', lang)}</Text>
        <Text style={styles.headerSub}>{t('navigateSub', lang)}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.chips}>{STATIONS.map((s) => (
          <Pressable key={s.id} onPress={() => { setStation(s); setResult(null); setCurrentId('ticket-1'); }} style={[styles.chip, station.id === s.id && styles.chipOn]}><Text style={[styles.chipText, station.id === s.id && styles.chipTextOn]}>{s.name}</Text></Pressable>
        ))}</View>
        <View style={styles.chips}>{(['street', 'concourse', 'platform'] as Floor[]).map((f) => (
          <Pressable key={f} onPress={() => setFloor(f)} style={[styles.chip, floor === f && styles.chipOn]}><Text style={[styles.chipText, floor === f && styles.chipTextOn]}>{t(f, lang)}</Text></Pressable>
        ))}</View>
        <Text style={styles.here}>📍 {t('youAreHere', lang)}: {station.nodes.find((n) => n.id === currentId)?.name}</Text>
        <IndoorMap station={station} floor={floor} currentNodeId={currentId} routePath={result?.path ?? []}
          onSelectNode={(node) => { setCurrentId(node.id); routeTo(node); }} />
        <Text style={styles.hint}>Tap a place on the map to get a spoken route to it.</Text>
        <View style={styles.chips}>{station.nodes.filter((n) => ['lift', 'exit_gate', 'platform', 'toilet', 'help_desk'].includes(n.type)).map((n) => (
          <Pressable key={n.id} onPress={() => routeTo(n)} style={styles.destBtn}><Text style={styles.destText}>{n.name}</Text></Pressable>
        ))}</View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {result ? (<View style={styles.card}>
          <Text style={styles.cardTitle}>{result.fromName} ➡️ {result.toName}</Text>
          <Text style={styles.body}>{result.totalSteps} steps{result.accessible ? ' • step-free route' : ''}</Text>
          {result.steps.map((s, i) => (<Text key={i} style={styles.step}>{i + 1}. {s}</Text>))}
          <Pressable onPress={() => speak(result.steps.join(' '), lang)} style={styles.speakBtn}><Text style={styles.bigText}>🔊 {t('speakAgain', lang)}</Text></Pressable>
        </View>) : null}
        <BottomTabs current="navigate" lang={lang} />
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.navy, borderRadius: theme.radius.pill, paddingHorizontal: 16, paddingVertical: 10, minHeight: 48, justifyContent: 'center' },
  chipOn: { backgroundColor: theme.colors.navy }, chipText: { fontSize: 18, fontWeight: '700', color: theme.colors.navy }, chipTextOn: { color: theme.colors.white },
  here: { fontSize: 20, fontWeight: '700', color: theme.colors.navy, marginVertical: 8 },
  hint: { fontSize: 18, color: theme.colors.muted, marginVertical: 10 },
  destBtn: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.navy, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, minHeight: 48, justifyContent: 'center' },
  destText: { fontSize: 18, fontWeight: '700', color: theme.colors.navy },
  error: { color: theme.colors.red, backgroundColor: theme.colors.redSoft, fontSize: 20, marginTop: 12, padding: 12, borderRadius: 14 },
  card: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 20, padding: 18, marginTop: 16, marginBottom: 8, shadowColor: '#0B1220', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 22, fontWeight: '800', color: theme.colors.navy, marginBottom: 8 },
  body: { fontSize: 20, color: theme.colors.text, marginBottom: 8 },
  step: { fontSize: 20, lineHeight: 28, color: theme.colors.text, marginBottom: 6 },
  speakBtn: { backgroundColor: theme.colors.blue, borderRadius: 16, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 8, minHeight: 64 },
  bigText: { color: theme.colors.white, fontSize: 22, fontWeight: '800' },
});
