import type { AlgorithmId, AlgorithmStep, Graph } from '../algorithms/types.ts'
import { algorithms } from '../algorithms/catalog.ts'
export function AlgorithmPanel({ algorithm, step, graph }: { algorithm: AlgorithmId; step?: AlgorithmStep; graph: Graph }) {
  const info = algorithms[algorithm]
  const spanning = algorithm === 'prim' || algorithm === 'kruskal'
  return <aside className="algorithm-panel">
    <section className="pseudocode-section"><div className="section-heading"><h2>Pseudocode</h2><span className="code-language">{algorithm.toUpperCase()}</span></div>
      <ol className="pseudocode">{info.pseudocode.map((line, index) => <li key={line} className={step?.line === index ? 'highlighted' : ''} aria-current={step?.line === index ? 'step' : undefined}><span className="line-number">{String(index + 1).padStart(2, '0')}</span><code>{line}</code></li>)}</ol>
    </section>
    <section className="state-section"><div className="section-heading"><h2>Live state</h2><span className="live-indicator">LIVE</span></div>
      <div className="state-row"><span>Visited</span><strong>{step?.visited.length ?? 0} <span className="text-muted">/ {graph.nodes.length}</span></strong></div>
      {spanning ? <div className="state-row"><span>Total weight</span><strong>{step?.totalWeight ?? 0}</strong></div> : <>
        {algorithm !== 'dijkstra' && <><div className="state-row"><span>{algorithm === 'bfs' ? 'Queue' : 'Stack'}</span><span className="text-muted">{algorithm === 'bfs' ? 'first → last' : 'bottom → top'}</span></div><div className="queue-chips">{step?.frontier.length ? step.frontier.map(node => <span key={node}>{node}</span>) : <em>Empty</em>}</div></>}
        <div className="distance-table" aria-label={algorithm === 'dijkstra' ? 'Shortest distances' : 'Discovered depths'}>{graph.nodes.map(node => <div key={node.id}><span>{node.id}</span><strong>{Number.isFinite(step?.distances[node.id]) ? step!.distances[node.id] : '∞'}</strong></div>)}</div>
        {algorithm === 'dfs' && <p className="tiny-note">Depths follow the discovery tree; they may not be shortest paths.</p>}
      </>}
    </section>
    <section className="complexity-section"><div className="section-heading"><h2>Under the hood</h2><span className="small-spark">✧</span></div><div className="complexity-grid"><div><span>Time complexity</span><strong>{info.time}</strong></div><div><span>Auxiliary space</span><strong>{info.space}</strong></div></div><p>{info.explanation}</p><p className="tiny-note">V = vertices · E = edges. Excludes graph storage and playback snapshots.</p></section>
  </aside>
}
