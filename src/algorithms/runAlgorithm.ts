import type { AlgorithmId, AlgorithmStep, Graph, GraphEdge } from './types.ts'

/** Pure, deterministic, undirected graph algorithms. No React, timers, or DOM. */
export function runAlgorithm(id: AlgorithmId, graph: Graph, start: string): AlgorithmStep[] {
  const ids = graph.nodes.map(node => node.id)
  if (new Set(ids).size !== ids.length) throw new Error('Node IDs must be unique.')
  if (new Set(graph.edges.map(edge => edge.id)).size !== graph.edges.length) throw new Error('Edge IDs must be unique.')
  const adjacency = new Map(ids.map(node => [node, [] as { node: string; edge: GraphEdge }[]]))
  for (const edge of graph.edges) {
    if (!adjacency.has(edge.source) || !adjacency.has(edge.target)) throw new Error('Every edge must connect existing nodes.')
    if (!Number.isFinite(edge.weight)) throw new Error('Edge weights must be finite.')
    if (id === 'dijkstra' && edge.weight < 0) throw new Error('Dijkstra requires nonnegative edge weights.')
    adjacency.get(edge.source)!.push({ node: edge.target, edge })
    adjacency.get(edge.target)!.push({ node: edge.source, edge })
  }
  if (ids.length === 0) return []
  if (!ids.includes(start)) throw new Error('Choose an existing starting node.')

  const steps: AlgorithmStep[] = []
  const visited = new Set<string>()
  const treeEdges = new Set<string>()
  const distances: Record<string, number> = Object.fromEntries(ids.map(node => [node, Infinity]))
  let totalWeight = 0
  const record = (line: number, message: string, current: string | null = null, frontier: string[] = [], activeEdge: string | null = null) => {
    steps.push({ line, message, current, frontier: [...frontier], visited: [...visited], treeEdges: [...treeEdges], activeEdge, distances: { ...distances }, totalWeight })
  }

  if (id === 'dfs') {
    const stack = [{ node: start, nextNeighbor: 0 }]
    const discovered = new Set([start])
    distances[start] = 0
    record(0, `Discover ${start} and add it to the stack.`, null, [start])
    while (stack.length) {
      const frame = stack[stack.length - 1]!
      const current = frame.node
      if (!visited.has(current)) {
        visited.add(current)
        record(2, `Visit ${current}. Follow this branch before returning.`, current, stack.map(item => item.node))
      }
      const neighbor = adjacency.get(current)![frame.nextNeighbor++]
      if (!neighbor) {
        stack.pop()
        record(6, `Backtrack from ${current}.`, current, stack.map(item => item.node))
        continue
      }
      record(3, `Inspect the connection ${current} → ${neighbor.node}.`, current, stack.map(item => item.node), neighbor.edge.id)
      if (!discovered.has(neighbor.node)) {
        discovered.add(neighbor.node)
        distances[neighbor.node] = distances[current]! + 1
        treeEdges.add(neighbor.edge.id)
        stack.push({ node: neighbor.node, nextNeighbor: 0 })
        record(5, `Discover ${neighbor.node} from ${current}.`, current, stack.map(item => item.node), neighbor.edge.id)
      }
    }
    record(7, `Traversal complete. Reached ${visited.size} of ${ids.length} nodes.`)
  } else if (id === 'bfs') {
    const frontier = [start]
    const discovered = new Set([start])
    distances[start] = 0
    record(0, `Discover ${start} and add it to the queue.`, null, frontier)
    let queueHead = 0
    // A queue cursor avoids repeated array.shift(), which would make BFS quadratic.
    while (queueHead < frontier.length) {
      const current = frontier[queueHead++]!
      const pending = () => frontier.slice(queueHead)
      record(2, `Explore ${current}.`, current, pending())
      const neighbors = adjacency.get(current)!
      for (const { node, edge } of neighbors) {
        record(3, `Inspect the connection ${current} → ${node}.`, current, pending(), edge.id)
        if (!discovered.has(node)) {
          discovered.add(node)
          distances[node] = distances[current]! + 1
          treeEdges.add(edge.id)
          frontier.push(node)
          record(5, `Discover ${node} from ${current}.`, current, pending(), edge.id)
        }
      }
      visited.add(current)
      record(6, `Finished exploring ${current}.`, current, pending())
    }
    record(7, `Traversal complete. Reached ${visited.size} of ${ids.length} nodes.`)
  } else if (id === 'dijkstra' || id === 'prim') {
    const parents = new Map<string, GraphEdge>()
    distances[start] = 0
    record(0, `Initialize ${start} with ${id === 'prim' ? 'key' : 'distance'} 0.`)
    while (visited.size < ids.length) {
      const remaining = ids.filter(node => !visited.has(node))
      const current = remaining.reduce((best, node) => distances[node]! < distances[best]! ? node : best)
      if (!Number.isFinite(distances[current])) {
        if (id === 'dijkstra') break
        distances[current] = 0
        record(3, `Start a new component at ${current}.`, current)
      }
      record(2, `Select ${current} with ${id === 'prim' ? 'key' : 'distance'} ${distances[current]}.`, current, remaining.filter(node => node !== current && Number.isFinite(distances[node])))
      visited.add(current)
      const parent = parents.get(current)
      if (parent) { treeEdges.add(parent.id); totalWeight += parent.weight }
      record(id === 'prim' ? 4 : 3, `Settle ${current}${parent ? ` via edge ${parent.source}–${parent.target}` : ''}.`, current)
      for (const { node, edge } of adjacency.get(current)!) {
        if (visited.has(node)) continue
        record(id === 'prim' ? 5 : 4, `Inspect ${current} → ${node} (weight ${edge.weight}).`, current, [], edge.id)
        const candidate = id === 'prim' ? edge.weight : distances[current]! + edge.weight
        if (candidate < distances[node]!) {
          distances[node] = candidate
          parents.set(node, edge)
          record(7, `Update ${node}: ${id === 'prim' ? 'key' : 'distance'} = ${candidate}.`, current, ids.filter(node => !visited.has(node) && Number.isFinite(distances[node])), edge.id)
        }
      }
    }
    record(8, id === 'prim' ? `Minimum spanning forest complete. Total weight: ${totalWeight}.` : `Shortest paths complete. Reached ${visited.size} of ${ids.length} nodes.`)
  } else {
    const parent = new Map(ids.map(node => [node, node]))
    const rank = new Map(ids.map(node => [node, 0]))
    const find = (node: string): string => {
      let root = node
      while (parent.get(root) !== root) root = parent.get(root)!
      while (node !== root) { const next = parent.get(node)!; parent.set(node, root); node = next }
      return root
    }
    record(0, 'Create one component for every node.')
    const edges = [...graph.edges].sort((a, b) => a.weight - b.weight || a.id.localeCompare(b.id))
    record(1, 'Sort all edges from lowest to highest weight.')
    for (const edge of edges) {
      record(2, `Consider ${edge.source}–${edge.target}, weight ${edge.weight}.`, null, [], edge.id)
      let a = find(edge.source), b = find(edge.target)
      if (a !== b) {
        if (rank.get(a)! < rank.get(b)!) [a, b] = [b, a]
        parent.set(b, a)
        if (rank.get(a) === rank.get(b)) rank.set(a, rank.get(a)! + 1)
        treeEdges.add(edge.id)
        totalWeight += edge.weight
        visited.add(edge.source); visited.add(edge.target)
        record(5, `Accept ${edge.source}–${edge.target}; total weight is ${totalWeight}.`, null, [], edge.id)
      } else record(6, 'Skip this edge: it would create a cycle.', null, [], edge.id)
    }
    ids.forEach(node => visited.add(node))
    record(7, `Minimum spanning forest complete. Total weight: ${totalWeight}.`)
  }
  return steps
}
