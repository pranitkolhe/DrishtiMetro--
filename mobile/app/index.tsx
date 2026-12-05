import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BigButton from '../src/components/BigButton';
import BottomTabs from '../src/components/BottomTabs';
import { LANGUAGES, t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';
import { theme } from '../src/lib/theme';

const LANG_KEY = 'drishti_lang';

const LANG_EN: Record<Language, string> = { mr: 'Marathi', hi: 'Hindi', en: 'English' };

export default function Home() {
  const router = useRouter();
  const [lang, setLang] = useState<Language | null>(null);

  useEffect(() => { AsyncStorage.getItem(LANG_KEY).then((v) => { if (v === 'mr' || v === 'hi' || v === 'en') setLang(v); }); }, []);

  const pick = async (code: Language) => {
    setLang(code);
    await AsyncStorage.setItem(LANG_KEY, code);
    speak(t('tagline', code), code);
  };

  if (!lang) {
    return (
      <SafeAreaView style={styles.wrap}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>DrishtiMetro</Text>
          <Text style={styles.headerSub}>Choose your language / भाषा निवडा / अपनी भाषा चुनें</Text>
        </View>
        <View style={styles.content}>
          {LANGUAGES.map((l) => (
            <Pressable key={l.code} onPress={() => pick(l.code)} style={styles.langBtn} accessibilityRole="button">
              <Text style={styles.langText}>{l.label}</Text>
              <Text style={styles.langSub}>{LANG_EN[l.code]}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('appName', lang)}</Text>
        <Text style={styles.headerSub}>{t('tagline', lang)}</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <BigButton emoji="📷" title={t('scan', lang)} subtitle={t('scanSub', lang)} onPress={() => router.push('/scan')} />
        <BigButton emoji="🎙️" title={t('ask', lang)} subtitle={t('askSub', lang)} color="#F59E0B" onPress={() => router.push('/ask')} />
        <BigButton emoji="🗺️" title={t('navigate', lang)} subtitle={t('navigateSub', lang)} color="#16A34A" onPress={() => router.push('/navigate')} />
        <BigButton emoji="🚇" title={t('journey', lang)} subtitle={t('journeySub', lang)} color="#0B1F4B" onPress={() => router.push('/journey')} />
        <View style={styles.row}>
          <Pressable style={styles.small} onPress={() => router.push('/navigate')} accessibilityRole="button">
            <Text style={[styles.smallText, { color: theme.colors.red }]}>🆘 {t('help', lang)}</Text>
          </Pressable>
          <Pressable style={styles.small} onPress={() => router.push('/settings')} accessibilityRole="button">
            <Text style={[styles.smallText, { color: theme.colors.navy }]}>⚙️ {t('settings', lang)}</Text>
          </Pressable>
        </View>
        <BottomTabs current="home" lang={lang} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: theme.colors.bg },
  header: { backgroundColor: theme.colors.navy, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTitle: { color: theme.colors.white, fontSize: 36, fontWeight: '900' },
  headerSub: { color: '#DBEAFE', fontSize: 20, lineHeight: 26, marginTop: 6 },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  langBtn: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.navy, borderRadius: theme.radius.card, paddingVertical: 20, marginBottom: 14, alignItems: 'center', minHeight: 80, justifyContent: 'center', shadowColor: '#0B1220', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  langText: { color: theme.colors.navy, fontSize: 32, fontWeight: '800' },
  langSub: { color: theme.colors.muted, fontSize: 18, marginTop: 2 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  small: { flex: 1, minHeight: 64, backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.border, borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#0B1220', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  smallText: { fontSize: 22, fontWeight: '800' },
});
