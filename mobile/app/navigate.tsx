import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import IndoorMap from '../src/components/IndoorMap';
import { STATIONS, type Station, type StationNode } from '../src/data/stations';
import { navigate as apiNavigate, type NavigateResult } from '../src/lib/api';
import { t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';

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
      <ScrollView showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
        <Text style={styles.title}>{t('navigate', lang)}</Text>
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20 },
  back: { paddingVertical: 12 }, backText: { fontSize: 22, fontWeight: '700', color: '#0B3D91' },
  title: { fontSize: 32, fontWeight: '900', color: '#0B3D91', marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { borderWidth: 2, borderColor: '#0B3D91', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10 },
  chipOn: { backgroundColor: '#0B3D91' }, chipText: { fontSize: 18, fontWeight: '700', color: '#0B3D91' }, chipTextOn: { color: '#fff' },
  here: { fontSize: 20, fontWeight: '700', marginVertical: 8 },
  hint: { fontSize: 18, color: '#444', marginVertical: 10 },
  destBtn: { backgroundColor: '#EFF6FF', borderWidth: 2, borderColor: '#0B3D91', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
  destText: { fontSize: 18, fontWeight: '700', color: '#0B3D91' },
  error: { color: '#DC2626', fontSize: 20, marginTop: 12 },
  card: { backgroundColor: '#EFF6FF', borderRadius: 20, padding: 18, marginTop: 16, marginBottom: 24 },
  cardTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  body: { fontSize: 20, marginBottom: 8 },
  step: { fontSize: 20, lineHeight: 28, marginBottom: 6 },
  speakBtn: { backgroundColor: '#065F46', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  bigText: { color: '#fff', fontSize: 22, fontWeight: '800' },
});
