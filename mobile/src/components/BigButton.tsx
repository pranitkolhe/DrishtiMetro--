import { Pressable, StyleSheet, Text, View } from 'react-native';

/** One huge, high-contrast button. The whole home screen is built from these. */
export default function BigButton(props: { title: string; subtitle?: string; emoji: string; onPress: () => void; color?: string }) {
  return (
    <Pressable onPress={props.onPress} accessibilityRole="button" accessibilityLabel={props.title}
      style={({ pressed }) => [styles.btn, { backgroundColor: props.color ?? '#0B3D91' }, pressed && styles.pressed]}>
      <Text style={styles.emoji}>{props.emoji}</Text>
      <View style={styles.textWrap}>
        <Text style={styles.title}>{props.title}</Text>
        {props.subtitle ? <Text style={styles.sub}>{props.subtitle}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', minHeight: 96, borderRadius: 20, paddingHorizontal: 20, paddingVertical: 16, marginBottom: 16 },
  pressed: { opacity: 0.8 },
  emoji: { fontSize: 44, marginRight: 16 },
  textWrap: { flex: 1 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800' },
  sub: { color: '#D6E4FF', fontSize: 18, marginTop: 4 },
});
