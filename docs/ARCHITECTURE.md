# Engineering decisions

## Execution is data

`runAlgorithm(algorithm, graph, start)` returns snapshots. Every snapshot includes the active pseudocode line, explanation, visited nodes, frontier, accepted edges and distance/key values. It never schedules time or touches UI state.

This buys deterministic replay, cheap-to-understand seeking, and direct algorithm tests. The tradeoff is trace storage: copying snapshots uses more memory than running an algorithm alone. The first release bounds graph size rather than adding workers, streaming or event-sourced reducers prematurely.

## React owns the clock, SVG owns the picture

`usePlayback` schedules one timeout at a time. Its cleanup handles pause, speed changes and unmounting. App event handlers reset playback before graph/start/algorithm changes. SVG receives only the graph and current snapshot; it does not advance the algorithm.

Pointer capture keeps dragging attached to a node outside its bounds. SVG coordinates use the inverse screen transform, so responsive scaling and letterboxing do not shift the pointer position.

## A plain graph model

Nodes have stable IDs and positions; edges refer to IDs and carry weights. Deleting a node removes incident edges. The initial editor allows undirected graphs with no duplicate edges or self-loops. Pure engines also tolerate loops and parallel edges; their validation rejects duplicate IDs, dangling endpoints and non-finite weights.

## Algorithm choices

BFS uses a queue cursor rather than repeatedly shifting an array. DFS keeps explicit frames with a neighbor cursor so it follows a branch completely before returning, without recursion depth problems. Dijkstra and Prim select minimum values through a linear scan. Kruskal uses union-find with rank and path compression.

Complexity labels refer to core algorithm work. Graph validation/building adjacency and copying visualization snapshots add costs separately. Kruskal's O(V + E) auxiliary-space label includes its union-find structure and sorted edge copy.

## Tests earn their place

Tests check behavior: traversal order/depth, shortest distances, minimum forest weight, unreachable vertices, zero/negative weights, validation, immutable inputs and independent snapshots. Independent Bellman-Ford and exhaustive spanning-tree references help catch shared assumptions that example-only tests might miss. Node's built-in runner avoids an additional framework until component or browser testing needs one.

## Release boundaries

All product data stays in browser memory and is lost on refresh. No backend, accounts, persistence, graph import or telemetry are part of this milestone. A static hosting workflow is prepared, but remote creation and public deployment remain separate release actions.
