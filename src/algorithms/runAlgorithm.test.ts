import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runAlgorithm } from './runAlgorithm.ts'
import { algorithms } from './catalog.ts'
import { sampleGraph } from '../data/sampleGraph.ts'
import type { AlgorithmId, Graph } from './types.ts'

const all = Object.keys(algorithms) as AlgorithmId[]
const result = (id: AlgorithmId, graph = sampleGraph(), start = graph.nodes[0]?.id ?? '') => runAlgorithm(id, graph, start).at(-1)!
function graphOf(ids: string[], edges: [string, string, number][]): Graph {
  return { nodes: ids.map(id => ({ id, x: 0, y: 0 })), edges: edges.map(([source, target, weight], index) => ({ id: String(index), source, target, weight })) }
}

test('BFS visits in layers and finds shortest unweighted distances', () => {
  const final = result('bfs')
  assert.deepEqual(final.visited, ['A', 'B', 'C', 'D', 'E', 'F'])
  assert.deepEqual(final.distances, { A: 0, B: 1, C: 1, D: 2, E: 2, F: 3 })
  assert.equal(final.treeEdges.length, 5)
})
test('DFS fully explores each branch before backtracking', () => {
  const final = result('dfs')
  assert.deepEqual(final.visited, ['A', 'B', 'C', 'E', 'D', 'F'])
  assert.deepEqual(final.treeEdges, ['AB', 'BC', 'CE', 'DE', 'DF'])
  assert.equal(final.distances.F, 5)
})
test('Dijkstra improves tentative distances through cheaper indirect paths', () => {
  assert.deepEqual(result('dijkstra').distances, { A: 0, B: 3, C: 2, D: 8, E: 10, F: 13 })
})
for (const id of ['prim', 'kruskal'] as const) {
  test(`${id} finds the known minimum spanning tree`, () => {
    assert.equal(result(id).totalWeight, 13)
    assert.equal(result(id).treeEdges.length, 5)
  })
  test(`${id} returns a forest for disconnected graphs, including isolated nodes`, () => {
    const final = result(id, graphOf(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 2], ['C', 'D', 3]]))
    assert.equal(final.totalWeight, 5)
    assert.equal(final.treeEdges.length, 2)
    assert.equal(final.visited.length, 5)
  })
  test(`${id} supports zero and negative weights and rejects self-loop cycles`, () => {
    const final = result(id, graphOf(['A', 'B', 'C'], [['A', 'A', -9], ['A', 'B', 0], ['B', 'C', -2], ['A', 'C', 5]]))
    assert.equal(final.totalWeight, -2)
    assert.equal(final.treeEdges.length, 2)
  })
}
for (const id of all) {
  test(`${id}: empty and single-node graphs`, () => {
    assert.deepEqual(runAlgorithm(id, { nodes: [], edges: [] }, ''), [])
    assert.deepEqual(result(id, graphOf(['A'], [])).visited, ['A'])
  })
  test(`${id}: does not mutate input or share snapshot collections`, () => {
    const graph = sampleGraph(), original = structuredClone(graph)
    const steps = runAlgorithm(id, graph, 'A')
    assert.deepEqual(graph, original)
    const first = structuredClone(steps[0])
    steps.at(-1)!.visited.push('X')
    steps.at(-1)!.distances.A = 99
    steps.at(-1)!.treeEdges.push('X')
    assert.deepEqual(steps[0], first)
    assert.ok(steps.every(step => step.line >= 0 && step.line < algorithms[id].pseudocode.length))
  })
  test(`${id}: rejects invalid edges and starting nodes`, () => {
    assert.throws(() => runAlgorithm(id, graphOf(['A'], [['A', 'Z', 1]]), 'A'), /existing nodes/)
    assert.throws(() => runAlgorithm(id, sampleGraph(), 'Z'), /starting node/)
    assert.throws(() => runAlgorithm(id, graphOf(['A', 'A'], []), 'A'), /unique/)
    const duplicate = graphOf(['A', 'B'], [['A', 'B', 1], ['A', 'B', 2]])
    duplicate.edges[1]!.id = duplicate.edges[0]!.id
    assert.throws(() => runAlgorithm(id, duplicate, 'A'), /unique/)
    assert.throws(() => runAlgorithm(id, graphOf(['A', 'B'], [['A', 'B', NaN]]), 'A'), /finite/)
  })
}
for (const id of ['bfs', 'dfs', 'dijkstra'] as const) {
  test(`${id} stops at unreachable components`, () => {
    const final = result(id, graphOf(['A', 'B', 'C'], [['A', 'B', 0]]))
    assert.deepEqual(final.visited, ['A', 'B'])
    assert.equal(final.distances.C, Infinity)
    assert.equal(final.distances.B, id === 'dijkstra' ? 0 : 1)
  })
}
test('Dijkstra rejects negative weights', () => {
  assert.throws(() => result('dijkstra', graphOf(['A', 'B'], [['A', 'B', -1]])), /nonnegative/)
})
test('Prim and Kruskal agree with brute-force MST weights on deterministic small graphs', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const nodes = ['A', 'B', 'C', 'D']
    const edges: [string, string, number][] = []
    nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b, j) => edges.push([a, b, ((seed * 7 + i * 11 + j * 3) % 17) - 3])))
    let minimum = Infinity
    for (let mask = 0; mask < 1 << edges.length; mask++) {
      const chosen = edges.filter((_, index) => mask & (1 << index))
      if (chosen.length !== 3) continue
      const reached = new Set(['A'])
      for (let pass = 0; pass < 4; pass++) for (const [a, b] of chosen) {
        if (reached.has(a)) reached.add(b)
        if (reached.has(b)) reached.add(a)
      }
      if (reached.size === 4) minimum = Math.min(minimum, chosen.reduce((sum, edge) => sum + edge[2], 0))
    }
    const graph = graphOf(nodes, edges)
    assert.equal(result('prim', graph).totalWeight, minimum)
    assert.equal(result('kruskal', graph).totalWeight, minimum)
  }
})
test('Dijkstra agrees with Bellman-Ford reference distances on deterministic graphs', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const nodes = ['A', 'B', 'C', 'D', 'E']
    const edges: [string, string, number][] = []
    nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b, j) => { if ((seed + i + j) % 3) edges.push([a, b, (seed * 3 + i + j * 2) % 11]) }))
    const distances: Record<string, number> = { A: 0, B: Infinity, C: Infinity, D: Infinity, E: Infinity }
    for (let pass = 0; pass < nodes.length - 1; pass++) for (const [a, b, weight] of edges) {
      distances[b] = Math.min(distances[b]!, distances[a]! + weight)
      distances[a] = Math.min(distances[a]!, distances[b]! + weight)
    }
    assert.deepEqual(result('dijkstra', graphOf(nodes, edges)).distances, distances)
  }
})
