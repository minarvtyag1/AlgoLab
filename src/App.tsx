import { useMemo, useState } from 'react'
import type { AlgorithmId, Graph } from './algorithms/types.ts'
import { algorithms } from './algorithms/catalog.ts'
import { runAlgorithm } from './algorithms/runAlgorithm.ts'
import { sampleGraph } from './data/sampleGraph.ts'
import { usePlayback } from './hooks/usePlayback.ts'
import { AlgorithmPanel } from './components/AlgorithmPanel.tsx'
import { GraphEditor } from './components/GraphEditor.tsx'
import { PlaybackControls } from './components/PlaybackControls.tsx'
import { Icon } from './components/Icon.tsx'

function App() {
  const [graph, setGraph] = useState<Graph>(sampleGraph)
  const [algorithm, setAlgorithm] = useState<AlgorithmId>('bfs')
  const [start, setStart] = useState('A')
  const [editorVersion, setEditorVersion] = useState(0)
  const steps = useMemo(() => runAlgorithm(algorithm, graph, start), [algorithm, graph, start])
  const playback = usePlayback(steps)
  const info = algorithms[algorithm]

  function updateGraph(next: Graph) {
    playback.reset()
    setGraph(next)
    if (!next.nodes.some(node => node.id === start)) setStart(next.nodes[0]?.id ?? '')
  }
  function loadGraph(next: Graph) { updateGraph(next); setEditorVersion(value => value + 1) }

  return <div className="app-shell">
    <header className="site-header"><div className="header-content"><a className="brand" href="./" aria-label="AlgoLab home"><span className="brand-mark"><Icon name="graph" size={23} /></span>Algo<span>Lab</span></a><div className="header-divider" /><span className="header-subtitle">A playground for curious minds</span><a className="header-link" href="#how-it-works">How it works <Icon name="arrow" size={15} /></a><span className="version-badge">v0.1</span></div></header>
    <main className="main-content">
      <div className="page-intro"><div><div className="eyebrow"><span /> THE GRAPH LAB</div><h1>Make algorithms <span>click.</span></h1><p>Build a graph. Follow the steps. See the logic come to life.</p></div><div className="lab-badge"><span className="status-dot" /> Interactive workspace</div></div>
      <section className="algorithm-selector" aria-label="Choose algorithm">{(Object.keys(algorithms) as AlgorithmId[]).map((id, index) => <button className={`algorithm-tab ${id === algorithm ? 'selected' : ''}`} key={id} onClick={() => { playback.reset(); setAlgorithm(id) }} aria-pressed={id === algorithm}><span className="tab-number">0{index + 1}</span>{({ bfs: 'BFS', dfs: 'DFS', dijkstra: 'Dijkstra', prim: 'Prim', kruskal: 'Kruskal' })[id]}{id === algorithm && <span className="tab-active-dot" />}</button>)}<span className="selector-caption">Five algorithms. Endless possibilities.</span></section>
      <div className="workspace-heading"><div><h2>{info.name}</h2><p>{info.description}</p></div><span className="category-tag">{info.category}</span></div>
      <div className="workspace-grid"><div className="visualizer-column">
        <div className="graph-options"><label>Start node <select aria-label="Starting node" value={start} disabled={graph.nodes.length === 0 || algorithm === 'kruskal'} onChange={event => { playback.reset(); setStart(event.target.value) }}>{graph.nodes.map(node => <option key={node.id}>{node.id}</option>)}</select></label><div><button onClick={() => loadGraph(sampleGraph())}><Icon name="reset" size={15} />Load example</button><button onClick={() => loadGraph({ nodes: [], edges: [] })}><Icon name="trash" size={15} />Clear</button></div></div>
        <GraphEditor key={editorVersion} graph={graph} step={playback.step} start={start} onChange={updateGraph} onStart={id => { playback.reset(); setStart(id) }} />
        <div className="graph-legend"><span><i className="legend-unvisited" />Unvisited</span><span><i className="legend-frontier" />Frontier</span><span><i className="legend-current" />Current</span><span><i className="legend-visited" />Visited / accepted</span></div>
        <PlaybackControls {...playback} disabled={steps.length === 0} onToggle={playback.toggle} onSeek={playback.seek} onSpeed={playback.setSpeed} onReset={playback.reset} />
        <div className="execution-message" role="status"><span className="message-icon"><Icon name="arrow" size={16} /></span><div><span className="message-label">{playback.index === playback.lastIndex && steps.length ? 'COMPLETE' : playback.playing ? 'RUNNING' : 'CURRENT STEP'}</span><p>{playback.step?.message ?? 'Add a node to start exploring.'}</p></div><span className="message-step">{String(playback.index + 1).padStart(2, '0')}</span></div>
      </div><AlgorithmPanel algorithm={algorithm} step={playback.step} graph={graph} /></div>
      <section id="how-it-works" className="learning-note"><span className="note-symbol">↳</span><div><h2>Small steps. Real understanding.</h2><p>Choose a tool to edit your graph, then run an algorithm. Pause, step backward, or scrub the timeline to explore any moment. Editing the graph restarts the trace.</p></div><span className="note-end">LEARN BY DOING</span></section>
    </main>
    <footer className="site-footer"><span>AlgoLab <span className="muted-dot">/</span> Built for the aha moment.</span><span>React + TypeScript + a little curiosity.</span></footer>
  </div>
}

export default App
