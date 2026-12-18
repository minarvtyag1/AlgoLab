import type { AlgorithmId, AlgorithmInfo } from './types.ts'

export const algorithms: Record<AlgorithmId, AlgorithmInfo> = {
  bfs: {
    name: 'Breadth-first search', category: 'Graph traversal',
    description: 'Explore a graph one neighborhood at a time. A queue keeps the closest unvisited nodes first.',
    time: 'O(V + E)', space: 'O(V)',
    explanation: 'Each reachable vertex enters the queue once. Every adjacent edge is inspected. BFS finds shortest paths by edge count, ignoring weights.',
    pseudocode: ['queue ← [start]; discover start', 'while queue is not empty:', '  node ← queue.shift()', '  for each neighbor of node:', '    if neighbor is undiscovered:', '      discover neighbor; enqueue it', '  mark node as visited', 'return traversal'],
  },
  dfs: {
    name: 'Depth-first search', category: 'Graph traversal',
    description: 'Follow a branch as far as it goes, then return to explore the next one. An explicit stack remembers the path.',
    time: 'O(V + E)', space: 'O(V)',
    explanation: 'Each reachable vertex is pushed once and every adjacent edge is inspected. This iterative implementation avoids recursion depth limits.',
    pseudocode: ['stack ← [start]; discover start', 'while stack is not empty:', '  node ← stack.top(); visit node', '  inspect next neighbor of node', '  if neighbor is undiscovered:', '    discover neighbor; push it', '  if no neighbors remain: pop node', 'return traversal'],
  },
  dijkstra: {
    name: 'Dijkstra’s algorithm', category: 'Shortest paths',
    description: 'Find the shortest weighted paths from a starting node by settling the nearest unsettled node first.',
    time: 'O(V² + E)', space: 'O(V)',
    explanation: 'A linear scan selects the next closest node. This keeps the implementation easy to inspect; a heap is a future optimization. Edge weights must be nonnegative.',
    pseudocode: ['distance[start] ← 0; others ← ∞', 'while an unsettled reachable node exists:', '  node ← unsettled node with least distance', '  settle node', '  for each unsettled neighbor:', '    candidate ← distance[node] + weight', '    if candidate < distance[neighbor]:', '      update distance and parent', 'return shortest-path tree'],
  },
  prim: {
    name: 'Prim’s algorithm', category: 'Minimum spanning forest',
    description: 'Grow a minimum spanning tree by attaching the cheapest connection to a new node. Restart for disconnected components.',
    time: 'O(V² + E)', space: 'O(V)',
    explanation: 'A linear scan chooses the smallest connection key. Each edge is inspected from its endpoints. Disconnected graphs produce a minimum spanning forest.',
    pseudocode: ['key[start] ← 0; others ← ∞', 'while unvisited nodes remain:', '  node ← node with smallest key', '  if key is ∞: start a new component', '  visit node; accept its parent edge', '  for each unvisited neighbor:', '    if weight < key[neighbor]:', '      update key and parent edge', 'return minimum spanning forest'],
  },
  kruskal: {
    name: 'Kruskal’s algorithm', category: 'Minimum spanning forest',
    description: 'Consider edges from lightest to heaviest. Keep an edge only when it connects two separate components.',
    time: 'O(E log E + V)', space: 'O(V + E)',
    explanation: 'Sorting dominates the running time. Union-find with path compression and union by rank rejects cycles. Space includes the sorted edge copy. Disconnected graphs produce a forest.',
    pseudocode: ['make a disjoint set for every node', 'sort edges by ascending weight', 'for each edge (u, v):', '  if find(u) ≠ find(v):', '    union(u, v)', '    accept edge', '  else: skip edge (cycle)', 'return minimum spanning forest'],
  },
}
