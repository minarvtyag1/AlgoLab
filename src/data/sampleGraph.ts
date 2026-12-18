import type { Graph } from '../algorithms/types.ts'

export function sampleGraph(): Graph {
  return {
    nodes: [
      { id: 'A', x: 130, y: 240 }, { id: 'B', x: 290, y: 125 },
      { id: 'C', x: 290, y: 355 }, { id: 'D', x: 480, y: 125 },
      { id: 'E', x: 480, y: 355 }, { id: 'F', x: 650, y: 240 },
    ],
    edges: [
      { id: 'AB', source: 'A', target: 'B', weight: 4 },
      { id: 'AC', source: 'A', target: 'C', weight: 2 },
      { id: 'BC', source: 'B', target: 'C', weight: 1 },
      { id: 'BD', source: 'B', target: 'D', weight: 5 },
      { id: 'CE', source: 'C', target: 'E', weight: 8 },
      { id: 'DE', source: 'D', target: 'E', weight: 2 },
      { id: 'DF', source: 'D', target: 'F', weight: 6 },
      { id: 'EF', source: 'E', target: 'F', weight: 3 },
    ],
  }
}
