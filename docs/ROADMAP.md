# AlgoLab development roadmap

Ship a useful vertical slice, then strengthen the product for public release. The current app works locally; the remaining release checks below are intentional next steps.

## Milestone 1 — Working algorithm playground (implemented)

- [x] React + strict TypeScript + Vite + Tailwind + SVG foundation.
- [x] Graph node creation, dragging, connection, deletion, and sample reset.
- [x] Pure graph engines with a shared execution snapshot format.
- [x] BFS and DFS traversal, including disconnected graph behavior.
- [x] Dijkstra shortest paths and Prim/Kruskal spanning forests.
- [x] Pause, replay, reverse/forward steps, speed, and timeline seeking.
- [x] Live pseudocode, execution messages, distances, and complexity notes.
- [x] Thirty correctness tests with independent reference comparisons.
- [x] Responsive layout and initial manual browser smoke checks.
- [x] CI and an opt-in static deployment workflow.

Acceptance: build/edit a graph, run each algorithm, inspect intermediate steps, and reproduce known results. `npm run check` passes.

## Milestone 2 — Editor confidence and accessibility

- [ ] Undo/redo graph edits; keep node movement separate from topology changes.
- [ ] Edit existing weights directly and offer a few useful example graphs.
- [ ] Add keyboard node creation/movement and review screen-reader graph semantics.
- [ ] Add visible state markers so color is not the only graph-state signal.
- [ ] Add JSON import/export with runtime validation and optional local persistence.
- [ ] Add a focused browser regression suite for editing and playback reset/timer behavior.

Acceptance: keyboard users can build a graph; edits are recoverable; imported invalid graphs cannot crash the app; browser regressions run in CI.

## Milestone 3 — Learning experience and release polish

- [ ] Destination selection and highlighted shortest-path reconstruction for Dijkstra.
- [ ] Component counts and edge decisions for minimum spanning forests.
- [ ] Dedicated explanations for disconnected graphs and weight limitations.
- [ ] Test at 320px, tablet and desktop sizes in multiple browsers; complete contrast and accessibility review.
- [ ] Add production error recovery and a useful empty/error state.
- [ ] Capture product screenshots, document key tradeoffs, and add portfolio case-study notes.

Acceptance: a new visitor understands the editor without a walkthrough; no known blocking accessibility, correctness, or mobile issues remain.

## Milestone 4 — Public launch

- [ ] Create/push a public repository after review.
- [ ] Enable GitHub Pages and run the deployment workflow.
- [ ] Verify the live site, including assets under the repository subpath.
- [ ] Add the live URL and screenshots to the README and résumé/project portfolio.
- [ ] Tag v1.0 and keep a short issue list based on real usage.

Acceptance: public HTTPS URL works, CI passes, onboarding is documented, no paid service is required.

## Later, only if useful

Directed graphs, side-by-side comparisons, heap-based Dijkstra/Prim, larger graphs with streamed traces, and additional algorithms. Avoid authentication, databases and a global state library until there is a concrete product need.
