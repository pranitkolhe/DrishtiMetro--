import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomTabs from '../src/components/BottomTabs';
import { apiBase } from '../src/lib/api';
import { LANGUAGES, t, type Language } from '../src/lib/i18n';
import { theme } from '../src/lib/theme';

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
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>← {t('back', lang)}</Text></Pressable>
        <Text style={styles.headerApp}>{t('appName', lang)}</Text>
        <Text style={styles.headerTitle}>{t('settings', lang)}</Text>
        <Text style={styles.headerSub}>{t('chooseLanguage', lang)}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.label}>{t('chooseLanguage', lang)}</Text>
        {LANGUAGES.map((l) => (
          <Pressable key={l.code} onPress={() => pick(l.code)} style={[styles.langBtn, lang === l.code && styles.on]}><Text style={[styles.langText, lang === l.code && styles.langTextOn]}>{l.label}</Text></Pressable>
        ))}
        <Text style={styles.label}>Backend</Text>
        <Text style={styles.body}>{apiBase}</Text>
        <Pressable onPress={check} style={styles.checkBtn}><Text style={styles.bigText}>Check connection</Text></Pressable>
        {health ? <Text style={styles.body}>{health}</Text> : null}
        <View style={styles.note}><Text style={styles.body}>DrishtiMetro prototype 0.1.0. No login. Language is stored only on this phone.</Text></View>
        <BottomTabs lang={lang} />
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
  label: { fontSize: 20, fontWeight: '700', color: theme.colors.navy, marginTop: 16, marginBottom: 8 },
  langBtn: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.navy, borderRadius: 16, paddingVertical: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 10, minHeight: 64 },
  on: { backgroundColor: theme.colors.navy }, langText: { fontSize: 24, fontWeight: '800', color: theme.colors.navy }, langTextOn: { color: theme.colors.white },
  body: { fontSize: 20, lineHeight: 28, color: theme.colors.text },
  checkBtn: { backgroundColor: theme.colors.blue, borderRadius: 16, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12, minHeight: 64 },
  bigText: { color: theme.colors.white, fontSize: 22, fontWeight: '800' },
  note: { marginTop: 24, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 14, padding: 14 },
});
