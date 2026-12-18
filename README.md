# AlgoLab

An interactive graph algorithm playground built with React, TypeScript, Vite, Tailwind CSS and SVG. Build a graph and follow BFS, DFS, Dijkstra, Prim and Kruskal one step at a time.

AlgoLab grew out of the [Semester 3 Network Planner](https://github.com/minarvtyag1/AlgoLab/tree/0ae020189ce1c72824310ba8404f4ebda078c92b), which used Prim’s algorithm to plan cable connections between hubs. AlgoLab extends that idea to five interactive algorithms. On the original eight-hub regional network, both implementations of Prim select seven connections for a simulated cost of ₹35,000.

## Run locally

Use **Node.js 24 LTS** and npm. Node's built-in TypeScript support runs the tests without an additional test framework.

```sh
npm ci
npm run dev
```

Open the address printed by Vite (normally http://localhost:5173).

```sh
npm test           # algorithm correctness and independent reference checks
npm run lint      # Oxlint
npm run build     # strict TypeScript checks and production build
npm run check     # all three
npm run preview   # serve the production build locally
```

## First milestone: usable algorithm playground

- Add and drag nodes; connect and delete nodes and edges.
- Weighted, undirected simple graphs, with a starting-node selector.
- All five algorithms, animated playback, pause/replay, previous/next step, reset, timeline seeking, and 0.5×–4× speed.
- Synchronized pseudocode, visited/frontier states, distances, and spanning-tree weight.
- Responsive layout, focus styles, keyboard-operable node/edge actions, and reduced-motion support.
- Thirty algorithm tests, including disconnected graphs, zero weights, invalid inputs, snapshot independence, brute-force MST checks and Bellman-Ford comparisons.
- Static build, CI checks, and a manually triggered GitHub Pages deployment workflow.

## Using the editor

1. Start with the example, or clear the canvas.
2. **Add node:** click empty canvas space.
3. **Move:** drag a node; click it to choose the start. The start selector offers the same action.
4. **Connect:** set the new edge weight, then select two nodes. Duplicate connections and self-loops are prevented. To change a weight, delete and reconnect the edge.
5. **Delete:** click a node or edge. Deleting a node also removes its incident edges.
6. Choose an algorithm and run it. Pause or seek to inspect any snapshot. Editing or changing algorithms resets playback.

Node and edge actions also support Enter/Space. Adding and dragging nodes currently require pointer input; full keyboard graph creation is planned before public release.

The editor supports **18 nodes and 45 edges**, and weights from **0 to 999**. The engine accepts any finite weights for Prim/Kruskal, but Dijkstra rejects negative weights. Traversals and Dijkstra visit only the starting component; Prim and Kruskal return a minimum spanning forest over all components. Neighbor order follows edge insertion order; ties are deterministic. DFS follows one branch fully before backtracking.

## Architecture

```text
src/algorithms/   Graph types, metadata/pseudocode, pure engines and tests
src/hooks/        Playback clock and timeline controls
src/components/   SVG editor, playback controls, pseudocode/live-state panel
src/data/         Example graph factory
src/App.tsx       Coordinates graph, algorithm and playback state
```

Algorithms produce complete snapshots without timers, React, or DOM access. The playback hook chooses a snapshot; components render it. Backward stepping needs no reversal logic, and correctness tests need no browser.

Displayed complexity describes the underlying algorithm, excluding input graph storage and visualization bookkeeping. Traces intentionally copy state, adding O(S × (V + E)) memory for S snapshots; adjacency construction uses O(V + E) space. Canvas limits keep this practical. Dijkstra and Prim use linear minimum selection instead of a heap: O(V² + E). This is a deliberate readability tradeoff for a small teaching canvas. Kruskal copies/sorts edges and uses union-find with path compression and union by rank.

Styling uses Tailwind's Vite integration and theme tokens, with component classes for the SVG and multi-state workspace. No icon library, animation framework, state library, backend, analytics, or external font requests are needed.

## Zero-cost deployment

[GitHub Pages is available for public repositories on GitHub Free](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). The app is entirely static.

1. Push this project to a public GitHub repository with a `main` branch.
2. In **Settings → Pages**, choose **GitHub Actions** as the publishing source.
3. Open **Actions → Deploy AlgoLab → Run workflow**.
4. The workflow runs tests, lint and build, then deploys `dist/`. Its deployment environment shows the live URL.

Deployment is manual so ordinary pushes run CI without publishing an unfinished change. Vite uses relative asset URLs so repository subpaths work.

See [the development roadmap](docs/ROADMAP.md) and [engineering decisions](docs/ARCHITECTURE.md) for the next milestones.
