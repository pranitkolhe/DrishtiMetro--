import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiBase } from '../src/lib/api';
import { LANGUAGES, t, type Language } from '../src/lib/i18n';

export default function Settings() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>('en');
  const [health, setHealth] = useState('');

  useEffect(() => { AsyncStorage.getItem('drishti_lang').then((v) => { if (v === 'mr' || v === 'hi' || v === 'en') setLang(v); }); }, []);

  const pick = async (code: Language) => { setLang(code); await AsyncStorage.setItem('drishti_lang', code); };
  const check = async () => {
    try { const r = await fetch(`${apiBase}/api/health`); const j = await r.json(); setHealth(JSON.stringify(j)); }
    catch { setHealth('Backend not reachable at ' + apiBase); }
  };

  return (
    <SafeAreaView style={styles.wrap}>
      <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
      <Text style={styles.title}>{t('settings', lang)}</Text>
      <Text style={styles.label}>{t('chooseLanguage', lang)}</Text>
      {LANGUAGES.map((l) => (
        <Pressable key={l.code} onPress={() => pick(l.code)} style={[styles.langBtn, lang === l.code && styles.on]}><Text style={styles.langText}>{l.label}</Text></Pressable>
      ))}
      <Text style={styles.label}>Backend</Text>
      <Text style={styles.body}>{apiBase}</Text>
      <Pressable onPress={check} style={styles.checkBtn}><Text style={styles.bigText}>Check connection</Text></Pressable>
      {health ? <Text style={styles.body}>{health}</Text> : null}
      <View style={styles.note}><Text style={styles.body}>DrishtiMetro prototype 0.1.0. No login. Language is stored only on this phone.</Text></View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20 },
  back: { paddingVertical: 12 }, backText: { fontSize: 22, fontWeight: '700', color: '#0B3D91' },
  title: { fontSize: 32, fontWeight: '900', color: '#0B3D91', marginBottom: 12 },
  label: { fontSize: 20, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  langBtn: { borderWidth: 2, borderColor: '#0B3D91', borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginBottom: 10 },
  on: { backgroundColor: '#0B3D91' }, langText: { fontSize: 24, fontWeight: '800', color: '#0B3D91' },
  body: { fontSize: 20, lineHeight: 28 },
  checkBtn: { backgroundColor: '#0B3D91', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 12 },
  bigText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  note: { marginTop: 24, backgroundColor: '#EFF6FF', borderRadius: 14, padding: 14 },
});
