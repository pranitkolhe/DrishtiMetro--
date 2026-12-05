import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Station, StationNode } from '../data/stations';
import { theme } from '../lib/theme';

const ICON: Record<string, string> = {
  entry_gate: '🚪', exit_gate: '🚪', ticket_counter: '🎫', lift: '🛗', escalator: '↕️', stairs: '🪜', platform: '🚇', toilet: '🚻', help_desk: '❓', concourse: '🏢',
};

/** Simple indoor floor plan drawn with Views — no external map library needed.
 *  Nodes are positioned by x/y (0-100). The route path is highlighted in blue;
 *  the current node gets a pulsing-style "you are here" marker. */
export default function IndoorMap(props: {
  station: Station;
  floor: 'street' | 'concourse' | 'platform';
  currentNodeId: string | null;
  routePath: string[];
  onSelectNode: (node: StationNode) => void;
}) {
  const nodes = props.station.nodes.filter((n) => n.floor === props.floor);
  return (
    <View style={styles.map} accessibilityLabel={`Indoor map, ${props.floor} floor`}>
      <Text style={styles.floorLabel}>{props.floor.toUpperCase()} FLOOR</Text>
      {nodes.map((node) => {
        const inRoute = props.routePath.includes(node.id);
        const isHere = props.currentNodeId === node.id;
        return (
          <Pressable key={node.id} onPress={() => props.onSelectNode(node)} accessibilityRole="button" accessibilityLabel={node.name}
            style={[styles.node, { left: `${node.x}%`, top: `${node.y}%` }, inRoute && styles.inRoute, isHere && styles.here]}>
            <Text style={styles.icon}>{isHere ? '📍' : ICON[node.type] ?? '•'}</Text>
            <Text style={[styles.nodeLabel, inRoute && styles.nodeLabelOn]} numberOfLines={2}>{node.name}</Text>
          </Pressable>
        );
      })}
      {nodes.length === 0 ? <Text style={styles.empty}>No places on this floor.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { height: 380, backgroundColor: '#EAF1FF', borderRadius: 20, borderWidth: 2, borderColor: theme.colors.navy, position: 'relative', overflow: 'hidden' },
  floorLabel: { position: 'absolute', top: 10, left: 14, fontSize: 16, fontWeight: '800', color: theme.colors.white, backgroundColor: theme.colors.navy, paddingHorizontal: 12, paddingVertical: 6, borderRadius: theme.radius.pill, overflow: 'hidden' },
  node: { position: 'absolute', width: 92, marginLeft: -46, alignItems: 'center', backgroundColor: theme.colors.surface, borderRadius: 12, borderWidth: 2, borderColor: theme.colors.navy, paddingVertical: 6, paddingHorizontal: 4 },
  inRoute: { backgroundColor: theme.colors.blue, borderColor: theme.colors.blueDark },
  here: { backgroundColor: '#FDE68A', borderColor: theme.colors.amber, borderWidth: 3 },
  icon: { fontSize: 26 },
  nodeLabel: { fontSize: 13, fontWeight: '700', color: theme.colors.text, textAlign: 'center' },
  nodeLabelOn: { color: theme.colors.white },
  empty: { marginTop: 160, textAlign: 'center', fontSize: 18, color: theme.colors.muted },
});
