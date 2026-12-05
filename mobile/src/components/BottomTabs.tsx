import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t, type Language } from '../lib/i18n';
import { theme } from '../lib/theme';

export type TabKey = 'home' | 'scan' | 'ask' | 'navigate' | 'journey';

const HOME_LABEL: Record<Language, string> = { mr: 'मुख्यपृष्ठ', hi: 'होम', en: 'Home' };

/** Simple bottom navigation: one row of large labelled buttons at the bottom of
 *  each main screen. Plain router.push — no new navigation library. */
export default function BottomTabs(props: { current?: TabKey; lang: Language }) {
  const router = useRouter();
  const tabs: { key: TabKey; emoji: string; label: string; route: string }[] = [
    { key: 'home', emoji: '⌂', label: HOME_LABEL[props.lang], route: '/' },
    { key: 'scan', emoji: '📷', label: t('scan', props.lang), route: '/scan' },
    { key: 'ask', emoji: '🎙️', label: t('ask', props.lang), route: '/ask' },
    { key: 'navigate', emoji: '🗺️', label: t('navigate', props.lang), route: '/navigate' },
    { key: 'journey', emoji: '🚇', label: t('journey', props.lang), route: '/journey' },
  ];
  return (
    <View style={styles.tabs}>
      {tabs.map((tab) => {
        const active = props.current === tab.key;
        return (
          <Pressable key={tab.key} onPress={() => router.push(tab.route as any)} accessibilityRole="button" accessibilityLabel={tab.label}
            style={[styles.tab, active && styles.tabOn]}>
            <Text style={styles.tabEmoji}>{tab.emoji}</Text>
            <Text style={[styles.tabText, active && styles.tabTextOn]} numberOfLines={2}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 8, marginTop: 20, marginBottom: 24 },
  tab: { flex: 1, minHeight: 64, backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.border, borderRadius: theme.radius.sm, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 2 },
  tabOn: { backgroundColor: theme.colors.navy, borderColor: theme.colors.navy },
  tabEmoji: { fontSize: 24 },
  tabText: { fontSize: 14, fontWeight: '800', color: theme.colors.navy, textAlign: 'center', marginTop: 2 },
  tabTextOn: { color: theme.colors.white },
});
