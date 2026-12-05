import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { askQuestion } from '../src/lib/api';
import { STATIONS } from '../src/data/stations';
import { t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';

const EXAMPLES: Record<Language, string[]> = {
  mr: ['लिफ्ट कुठे आहे?', 'बाहेर जाण्याचा दरवाजा कुठे आहे?', 'प्लॅटफॉर्म २ कुठे आहे?'],
  hi: ['लिफ्ट कहाँ है?', 'बाहर जाने का गेट कहाँ है?', 'प्लेटफॉर्म 2 कहाँ है?'],
  en: ['Where is the lift?', 'Where is the exit gate?', 'Where is Platform 2?'],
};

export default function Ask() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>('en');
  const [stationId, setStationId] = useState('civil-court');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { AsyncStorage.getItem('drishti_lang').then((v) => { if (v === 'mr' || v === 'hi' || v === 'en') setLang(v); }); }, []);

  const ask = async (q: string) => {
    if (!q.trim()) return;
    setBusy(true); setError(''); setAnswer('');
    try {
      const r = await askQuestion({ question: q.trim(), language: lang, stationId });
      setAnswer(r.answer);
      speak(r.answer, lang);
    } catch (e) {
      const msg = e instanceof Error ? e.message : t('noService', lang);
      setError(msg); speak(t('noService', lang), lang);
    } finally { setBusy(false); }
  };

  return (
    <SafeAreaView style={styles.wrap}>
      <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
      <Text style={styles.title}>{t('ask', lang)}</Text>
      <Text style={styles.label}>{t('station', lang)}</Text>
      <View style={styles.chips}>{STATIONS.map((s) => (
        <Pressable key={s.id} onPress={() => setStationId(s.id)} style={[styles.chip, stationId === s.id && styles.chipOn]}><Text style={[styles.chipText, stationId === s.id && styles.chipTextOn]}>{s.name}</Text></Pressable>
      ))}</View>
      <TextInput value={question} onChangeText={setQuestion} placeholder={t('typeQuestion', lang)} style={styles.input} multiline accessibilityLabel={t('typeQuestion', lang)} />
      <Pressable onPress={() => ask(question)} disabled={busy} style={[styles.big, busy && styles.dim]}><Text style={styles.bigText}>{busy ? '...' : `🎙️ ${t('askButton', lang)}`}</Text></Pressable>
      {EXAMPLES[lang].map((ex) => (
        <Pressable key={ex} onPress={() => { setQuestion(ex); ask(ex); }} style={styles.example}><Text style={styles.exampleText}>{ex}</Text></Pressable>
      ))}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {answer ? (<View style={styles.card}><Text style={styles.body}>{answer}</Text>
        <Pressable onPress={() => speak(answer, lang)} style={styles.speakBtn}><Text style={styles.bigText}>🔊 {t('speakAgain', lang)}</Text></Pressable>
      </View>) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20 },
  back: { paddingVertical: 12 }, backText: { fontSize: 22, fontWeight: '700', color: '#0B3D91' },
  title: { fontSize: 32, fontWeight: '900', color: '#0B3D91', marginBottom: 12 },
  label: { fontSize: 20, fontWeight: '700', marginTop: 8, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 2, borderColor: '#0B3D91', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10 },
  chipOn: { backgroundColor: '#0B3D91' }, chipText: { fontSize: 18, fontWeight: '700', color: '#0B3D91' }, chipTextOn: { color: '#fff' },
  input: { borderWidth: 2, borderColor: '#0B3D91', borderRadius: 16, fontSize: 22, padding: 16, marginTop: 16, minHeight: 80 },
  big: { backgroundColor: '#065F46', borderRadius: 20, paddingVertical: 20, alignItems: 'center', marginTop: 16 },
  dim: { opacity: 0.6 }, bigText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  example: { backgroundColor: '#EFF6FF', borderRadius: 14, padding: 14, marginTop: 10 },
  exampleText: { fontSize: 20, color: '#0B3D91' },
  error: { color: '#DC2626', fontSize: 20, marginTop: 16 },
  card: { backgroundColor: '#ECFDF5', borderRadius: 20, padding: 18, marginTop: 16 },
  body: { fontSize: 22, lineHeight: 30 },
  speakBtn: { backgroundColor: '#065F46', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 12 },
});
