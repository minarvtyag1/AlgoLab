export interface GraphNode { id: string; x: number; y: number }
export interface GraphEdge { id: string; source: string; target: string; weight: number }
export interface Graph { nodes: GraphNode[]; edges: GraphEdge[] }
export type AlgorithmId = 'bfs' | 'dfs' | 'dijkstra' | 'prim' | 'kruskal'

/** Complete snapshots make seeking and reverse playback deterministic. */
export interface AlgorithmStep {
  line: number
  message: string
  current: string | null
  visited: string[]
  frontier: string[]
  treeEdges: string[]
  activeEdge: string | null
  distances: Record<string, number>
  totalWeight: number
}

export interface AlgorithmInfo {
  name: string
  category: string
  description: string
  time: string
  space: string
  explanation: string
  pseudocode: string[]
}
