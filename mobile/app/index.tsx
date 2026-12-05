import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BigButton from '../src/components/BigButton';
import { LANGUAGES, t, type Language } from '../src/lib/i18n';
import { speak } from '../src/lib/speech';

const LANG_KEY = 'drishti_lang';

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
        <Text style={styles.title}>DrishtiMetro</Text>
        <Text style={styles.choose}>Choose your language / भाषा निवडा / अपनी भाषा चुनें</Text>
        {LANGUAGES.map((l) => (
          <Pressable key={l.code} onPress={() => pick(l.code)} style={styles.langBtn} accessibilityRole="button">
            <Text style={styles.langText}>{l.label}</Text>
          </Pressable>
        ))}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.wrap}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t('appName', lang)}</Text>
        <Text style={styles.tag}>{t('tagline', lang)}</Text>
        <BigButton emoji="📷" title={t('scan', lang)} subtitle={t('scanSub', lang)} onPress={() => router.push('/scan')} />
        <BigButton emoji="🎙️" title={t('ask', lang)} subtitle={t('askSub', lang)} color="#065F46" onPress={() => router.push('/ask')} />
        <BigButton emoji="🗺️" title={t('navigate', lang)} subtitle={t('navigateSub', lang)} color="#7C3AED" onPress={() => router.push('/navigate')} />
        <BigButton emoji="🚇" title={t('journey', lang)} subtitle={t('journeySub', lang)} color="#B45309" onPress={() => router.push('/journey')} />
        <View style={styles.row}>
          <Pressable style={[styles.small, { backgroundColor: '#DC2626' }]} onPress={() => router.push('/navigate')} accessibilityRole="button">
            <Text style={styles.smallText}>🆘 {t('help', lang)}</Text>
          </Pressable>
          <Pressable style={[styles.small, { backgroundColor: '#334155' }]} onPress={() => router.push('/settings')} accessibilityRole="button">
            <Text style={styles.smallText}>⚙️ {t('settings', lang)}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 12 },
  title: { fontSize: 40, fontWeight: '900', color: '#0B3D91', marginBottom: 4 },
  tag: { fontSize: 20, color: '#333', marginBottom: 24 },
  choose: { fontSize: 24, fontWeight: '700', marginVertical: 24, textAlign: 'center' },
  langBtn: { backgroundColor: '#0B3D91', borderRadius: 20, paddingVertical: 28, marginBottom: 16, alignItems: 'center' },
  langText: { color: '#fff', fontSize: 32, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  small: { flex: 1, borderRadius: 16, paddingVertical: 20, alignItems: 'center' },
  smallText: { color: '#fff', fontSize: 22, fontWeight: '800' },
});
