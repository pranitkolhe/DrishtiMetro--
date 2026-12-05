import type { StationMap, StationMapNode } from '../lib/api';

interface Props {
  map: StationMap;
  floor: 'street' | 'concourse' | 'platform';
  fromNodeId?: string;
  routePath?: string[];
  onSelectNode?: (node: StationMapNode) => void;
}

const TYPE_ICON: Record<string, string> = {
  entry_gate: '🚪',
  exit_gate: '🚪',
  ticket_counter: '🎟',
  lift: '🛗',
  escalator: '↕',
  stairs: '🪜',
  platform: '🚇',
  toilet: '🚻',
  help_desk: 'ℹ',
  concourse: '●',
};

/** SVG indoor map: nodes as labelled dots, edges as lines, route in blue. */
export default function IndoorMap({ map, floor, fromNodeId, routePath = [], onSelectNode }: Props) {
  const nodes = map.nodes.filter((n) => n.floor === floor);
  const nodeById = new Map(map.nodes.map((n) => [n.id, n]));
  const routeSet = new Set(routePath);

  const routeLines = [] as { x1: number; y1: number; x2: number; y2: number }[];
  for (let i = 0; i + 1 < routePath.length; i++) {
    const a = nodeById.get(routePath[i]);
    const b = nodeById.get(routePath[i + 1]);
    if (a && b && a.floor === floor && b.floor === floor) {
      routeLines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
  }

  return (
    <div className="map-wrap">
      <svg viewBox="0 0 100 100" role="img" aria-label={`Indoor map of ${map.name}, ${floor} floor`}>
        <rect x="2" y="2" width="96" height="96" rx="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.8" />
        {map.edges.map((e) => {
          const a = nodeById.get(e.from);
          const b = nodeById.get(e.to);
          if (!a || !b || a.floor !== floor || b.floor !== floor) return null;
          const onRoute =
            routePath.includes(e.from) && routePath.includes(e.to) &&
            Math.abs(routePath.indexOf(e.from) - routePath.indexOf(e.to)) === 1;
          return (
            <line
              key={`${e.from}-${e.to}`}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={onRoute ? '#2563eb' : '#cbd5e1'}
              strokeWidth={onRoute ? 1.6 : 0.7}
            />
          );
        })}
        {routeLines.map((l, i) => (
          <line key={`r${i}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="#2563eb" strokeWidth="1.6" />
        ))}
        {nodes.map((n) => {
          const isStart = n.id === fromNodeId;
          const onRoute = routeSet.has(n.id);
          return (
            <g key={n.id} onClick={() => onSelectNode?.(n)} style={{ cursor: onSelectNode ? 'pointer' : 'default' }}>
              <circle
                cx={n.x} cy={n.y} r={isStart ? 5.5 : 4.5}
                fill={isStart ? '#f59e0b' : onRoute ? '#2563eb' : '#ffffff'}
                stroke="#0b1220" strokeWidth="0.8"
              />
              <text x={n.x} y={n.y - 6.5} textAnchor="middle" fontSize="3.4" fill="#0b1220" fontWeight="700">
                {isStart ? '★ ' : ''}{TYPE_ICON[n.type] ?? '●'} {n.name}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="map-legend">
        <span><span className="legend-dot" style={{ background: '#f59e0b' }} />You are here</span>
        <span><span className="legend-dot" style={{ background: '#2563eb' }} />Route</span>
        <span><span className="legend-dot" style={{ background: '#ffffff', border: '1px solid #94a3b8' }} />Place</span>
      </div>
      <p className="footer-note">
        {map.name} — {floor} floor. Tap a place to use it as a start or destination.
      </p>
    </div>
  );
}
