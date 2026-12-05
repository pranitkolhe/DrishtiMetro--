import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Station, StationNode } from '../data/stations';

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
            <Text style={styles.nodeLabel} numberOfLines={2}>{node.name}</Text>
          </Pressable>
        );
      })}
      {nodes.length === 0 ? <Text style={styles.empty}>No places on this floor.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { height: 380, backgroundColor: '#EAF1FF', borderRadius: 20, borderWidth: 3, borderColor: '#0B3D91', position: 'relative', overflow: 'hidden' },
  floorLabel: { position: 'absolute', top: 10, left: 14, fontSize: 16, fontWeight: '800', color: '#0B3D91' },
  node: { position: 'absolute', width: 92, marginLeft: -46, alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 2, borderColor: '#0B3D91', paddingVertical: 6, paddingHorizontal: 4 },
  inRoute: { backgroundColor: '#2563EB', borderColor: '#1E40AF' },
  here: { backgroundColor: '#FDE68A', borderColor: '#D97706', borderWidth: 3 },
  icon: { fontSize: 26 },
  nodeLabel: { fontSize: 13, fontWeight: '700', color: '#111', textAlign: 'center' },
  empty: { marginTop: 160, textAlign: 'center', fontSize: 18, color: '#555' },
});
