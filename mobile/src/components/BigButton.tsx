import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../lib/theme';

/** One huge, high-contrast button. The whole home screen is built from these. */
export default function BigButton(props: { title: string; subtitle?: string; emoji: string; onPress: () => void; color?: string }) {
  return (
    <Pressable onPress={props.onPress} accessibilityRole="button" accessibilityLabel={props.title}
      style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>
      <View style={[styles.iconTile, { backgroundColor: props.color ?? theme.colors.blue }]}>
        <Text style={styles.emoji}>{props.emoji}</Text>
      </View>
      <View style={styles.textWrap}>
        <Text style={styles.title}>{props.title}</Text>
        {props.subtitle ? <Text style={styles.sub}>{props.subtitle}</Text> : null}
      </View>
      <Text style={styles.chev}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row', alignItems: 'center', minHeight: 104, borderRadius: theme.radius.card,
    paddingHorizontal: 16, paddingVertical: 16, marginBottom: 14,
    backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.border,
    shadowColor: '#0B1220', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2,
  },
  pressed: { opacity: 0.75 },
  iconTile: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  emoji: { fontSize: 32 },
  textWrap: { flex: 1 },
  title: { color: theme.colors.navy, fontSize: 26, fontWeight: '800' },
  sub: { color: theme.colors.muted, fontSize: 18, marginTop: 4 },
  chev: { color: theme.colors.muted, fontSize: 32, fontWeight: '800', marginLeft: 8 },
});
