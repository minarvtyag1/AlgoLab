import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { AlgorithmStep, Graph, GraphNode } from '../algorithms/types.ts'
import { Icon } from './Icon.tsx'

type Tool = 'move' | 'plus' | 'link' | 'trash'
interface Props { graph: Graph; step?: AlgorithmStep; start: string; onChange: (graph: Graph) => void; onStart: (id: string) => void }
const tools: { id: Tool; label: string }[] = [
  { id: 'move', label: 'Move' }, { id: 'plus', label: 'Add node' },
  { id: 'link', label: 'Connect' }, { id: 'trash', label: 'Delete' },
]

export function GraphEditor({ graph, step, start, onChange, onStart }: Props) {
  const [tool, setTool] = useState<Tool>('move')
  const [source, setSource] = useState<string | null>(null)
  const [weight, setWeight] = useState('1')
  const [notice, setNotice] = useState('Drag nodes to arrange your graph. Select a tool to edit.')
  const drag = useRef<{ id: string; moved: boolean; x: number; y: number } | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const nodes = new Map(graph.nodes.map(node => [node.id, node]))
  const point = (event: ReactPointerEvent<SVGSVGElement>) => {
    const matrix = svg.current?.getScreenCTM()
    if (!matrix) return { x: 400, y: 240 }
    const position = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    return { x: Math.max(32, Math.min(768, position.x)), y: Math.max(36, Math.min(444, position.y)) }
  }

  function chooseTool(next: Tool) {
    setTool(next); setSource(null)
    setNotice({ move: 'Drag nodes to move them. Click a node to choose the start.', plus: 'Click an empty area to add a node (maximum 18).', link: 'Select two nodes to connect. Set the edge weight below.', trash: 'Click a node or an edge to delete it.' }[next])
  }

  function selectNode(node: GraphNode) {
    if (tool === 'trash') {
      onChange({ nodes: graph.nodes.filter(item => item.id !== node.id), edges: graph.edges.filter(edge => edge.source !== node.id && edge.target !== node.id) })
    } else if (tool === 'link') {
      if (!source) { setSource(node.id); setNotice(`Now choose a node to connect with ${node.id}.`); return }
      if (source === node.id) { setSource(null); return }
      if (graph.edges.some(edge => [edge.source, edge.target].includes(source) && [edge.source, edge.target].includes(node.id))) {
        setNotice('Those nodes are already connected. Delete the edge to replace its weight.'); setSource(null); return
      }
      const value = Number(weight)
      if (weight.trim() === '' || !Number.isFinite(value) || value < 0 || value > 999) { setNotice('Enter a weight between 0 and 999.'); return }
      if (graph.edges.length >= 45) { setNotice('This learning canvas supports up to 45 edges.'); return }
      onChange({ ...graph, edges: [...graph.edges, { id: `${source}-${node.id}`, source, target: node.id, weight: value }] })
      setSource(null); setNotice('Connected. Select another pair to keep building.')
    } else if (tool === 'move') onStart(node.id)
  }

  return <section className="canvas-panel" aria-label="Interactive graph editor">
    <div className="canvas-toolbar">
      <div className="tool-group" role="group" aria-label="Graph tools">
        {tools.map(item => <button key={item.id} className={`tool-button ${tool === item.id ? 'active' : ''}`} onClick={() => chooseTool(item.id)} aria-pressed={tool === item.id} title={item.label}><Icon name={item.id} /><span>{item.label}</span></button>)}
      </div>
      <span className="graph-type"><span className="status-dot" /> Undirected graph</span>
    </div>
    {tool === 'link' && <label className="weight-input">New edge weight <input type="number" min="0" max="999" value={weight} onChange={event => setWeight(event.target.value)} /></label>}
    <svg ref={svg} className={`graph-canvas tool-${tool}`} viewBox="0 0 800 480" aria-label="Editable graph. Use the node buttons to choose the start, connect or delete nodes."
      onPointerDown={event => {
        if (event.target !== event.currentTarget && !(event.target as Element).classList.contains('canvas-background')) return
        if (tool !== 'plus') return
        if (graph.nodes.length >= 18) { setNotice('This learning canvas supports up to 18 nodes.'); return }
        const id = 'ABCDEFGHIJKLMNOPQR'.split('').find(letter => !nodes.has(letter))!
        onChange({ ...graph, nodes: [...graph.nodes, { id, ...point(event) }] })
      }}
      onPointerMove={event => {
        if (!drag.current) return
        if (Math.hypot(event.clientX - drag.current.x, event.clientY - drag.current.y) < 3 && !drag.current.moved) return
        drag.current.moved = true
        const position = point(event)
        onChange({ ...graph, nodes: graph.nodes.map(node => node.id === drag.current!.id ? { ...node, ...position } : node) })
      }}
      onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
      <defs><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#d8ded9" /></pattern></defs>
      <rect className="canvas-background" width="800" height="480" fill="url(#dots)" />
      {graph.edges.map(edge => {
        const a = nodes.get(edge.source)!, b = nodes.get(edge.target)!
        const selected = step?.treeEdges.includes(edge.id)
        const active = step?.activeEdge === edge.id
        const removeEdge = () => { if (tool === 'trash') onChange({ ...graph, edges: graph.edges.filter(item => item.id !== edge.id) }) }
        return <g key={edge.id} className={`graph-edge ${selected ? 'selected' : ''} ${active ? 'inspecting' : ''}`}
          role={tool === 'trash' ? 'button' : undefined} tabIndex={tool === 'trash' ? 0 : undefined}
          aria-label={`Delete edge ${edge.source} to ${edge.target}`} onClick={removeEdge}
          onKeyDown={event => { if (tool === 'trash' && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); removeEdge() } }}>
          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
          <line className="edge-hit" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
          <rect x={(a.x + b.x) / 2 - 15} y={(a.y + b.y) / 2 - 12} width="30" height="24" rx="7" />
          <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 1}>{edge.weight}</text>
        </g>
      })}
      {graph.nodes.map(node => <g key={node.id} role="button" tabIndex={0} aria-label={`Node ${node.id}${node.id === start ? ', start node' : ''}`} className={`graph-node ${step?.visited.includes(node.id) ? 'visited' : ''} ${step?.frontier.includes(node.id) ? 'frontier' : ''} ${step?.current === node.id ? 'current' : ''} ${source === node.id ? 'connecting' : ''}`}
        transform={`translate(${node.x},${node.y})`}
        onPointerDown={event => { if (tool === 'move') { event.currentTarget.setPointerCapture(event.pointerId); drag.current = { id: node.id, moved: false, x: event.clientX, y: event.clientY } } }}
        onPointerUp={event => { const moved = drag.current?.moved; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); drag.current = null; if (!moved) selectNode(node) }}
        onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectNode(node) } }}>
        {node.id === start && <text className="start-label" y="-38">START</text>}
        <circle className="node-halo" r="32" /><circle className="node-body" r="25" /><text className="node-letter" y="1">{node.id}</text>
      </g>)}
      {graph.nodes.length === 0 && <text className="empty-canvas" x="400" y="240">Choose “Add node” and click to begin.</text>}
    </svg>
    <div className="canvas-footer"><p aria-live="polite">{notice}</p><span>{graph.nodes.length} nodes <span className="muted-dot">·</span> {graph.edges.length} edges</span></div>
  </section>
}
