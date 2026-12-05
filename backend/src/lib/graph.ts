// Dijkstra shortest path on a station graph. Distance is in steps.
// Edges are undirected. When accessibleOnly is true, only accessible edges are used
// (lift route instead of stairs/escalator).

export interface GraphEdge { from: string; to: string; steps: number; accessible: boolean }

export interface RouteResult { path: string[]; totalSteps: number; accessible: boolean }

export function dijkstra(edges: GraphEdge[], from: string, to: string, accessibleOnly = false): RouteResult | null {
  if (from === to) return { path: [from], totalSteps: 0, accessible: true };
  const usable = accessibleOnly ? edges.filter((e) => e.accessible) : edges;
  const adj = new Map<string, { node: string; steps: number; accessible: boolean }[]>();
  for (const e of usable) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    if (!adj.has(e.to)) adj.set(e.to, []);
    adj.get(e.from)!.push({ node: e.to, steps: e.steps, accessible: e.accessible });
    adj.get(e.to)!.push({ node: e.from, steps: e.steps, accessible: e.accessible });
  }
  const dist = new Map<string, number>([[from, 0]]);
  const prev = new Map<string, string>();
  const prevAccessible = new Map<string, boolean>();
  const visited = new Set<string>();
  while (true) {
    let cur: string | null = null; let best = Infinity;
    for (const [node, d] of dist) if (!visited.has(node) && d < best) { best = d; cur = node; }
    if (cur === null) return null;
    if (cur === to) break;
    visited.add(cur);
    for (const n of adj.get(cur) ?? []) {
      const nd = best + n.steps;
      if (nd < (dist.get(n.node) ?? Infinity)) { dist.set(n.node, nd); prev.set(n.node, cur); prevAccessible.set(n.node, n.accessible); }
    }
  }
  const path = [to]; let c = to; let allAccessible = true;
  while (c !== from) { if (prevAccessible.get(c) === false) allAccessible = false; c = prev.get(c)!; path.unshift(c); }
  return { path, totalSteps: dist.get(to) ?? 0, accessible: allAccessible };
}

/** Try the step-free route first; fall back to any route only if no step-free route exists. */
export function bestRoute(edges: GraphEdge[], from: string, to: string): RouteResult | null {
  return dijkstra(edges, from, to, true) ?? dijkstra(edges, from, to, false);
}
