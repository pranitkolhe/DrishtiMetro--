import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../src/components/BottomTabs';
import { askQuestion } from '../src/lib/api';
import { STATIONS } from '../src/data/stations';
import { t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';
import { theme } from '../src/lib/theme';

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
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
        <Text style={styles.headerApp}>{t('appName', lang)}</Text>
        <Text style={styles.headerTitle}>{t('ask', lang)}</Text>
        <Text style={styles.headerSub}>{t('askSub', lang)}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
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
        <BottomTabs current="ask" lang={lang} />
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
  label: { fontSize: 20, fontWeight: '700', color: theme.colors.navy, marginTop: 8, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.navy, borderRadius: theme.radius.pill, paddingHorizontal: 16, paddingVertical: 10, minHeight: 48, justifyContent: 'center' },
  chipOn: { backgroundColor: theme.colors.navy }, chipText: { fontSize: 18, fontWeight: '700', color: theme.colors.navy }, chipTextOn: { color: theme.colors.white },
  input: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.navy, borderRadius: 16, fontSize: 22, color: theme.colors.text, padding: 16, marginTop: 16, minHeight: 80 },
  big: { backgroundColor: theme.colors.blue, borderRadius: 20, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', marginTop: 16, minHeight: 64 },
  dim: { opacity: 0.6 }, bigText: { color: theme.colors.white, fontSize: 24, fontWeight: '800' },
  example: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.border, borderRadius: 14, padding: 14, marginTop: 10, minHeight: 48, justifyContent: 'center' },
  exampleText: { fontSize: 20, color: theme.colors.navy },
  error: { color: theme.colors.red, backgroundColor: theme.colors.redSoft, fontSize: 20, marginTop: 16, padding: 12, borderRadius: 14 },
  card: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 20, padding: 18, marginTop: 16, shadowColor: '#0B1220', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  body: { fontSize: 22, lineHeight: 30, color: theme.colors.text },
  speakBtn: { backgroundColor: theme.colors.blue, borderRadius: 16, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12, minHeight: 64 },
});
