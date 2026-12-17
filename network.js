"use strict";

// The algorithms work with plain data, so they can be tested without a browser.
const Network = (() => {
  const examples = {
    regional: { count: 8, edges: [[0,1,4],[0,6,7],[0,7,6],[0,4,14],
      [1,2,5],[1,7,9],[1,3,13],[2,3,3],[2,4,11],[3,4,2],
      [4,5,8],[4,6,15],[5,6,10],[6,7,12]] },
    small: { count: 6, edges: [[0,1,6],[0,4,11],[0,5,4],[1,2,5],
      [1,3,9],[1,5,7],[2,3,3],[3,4,8],[4,5,2],[0,3,14]] },
    telecom: { count: 10, edges: [[0,1,4],[0,7,8],[0,8,6],[0,9,3],
      [0,5,11],[1,2,7],[1,8,9],[2,3,5],[2,9,10],[3,4,4],
      [3,9,6],[4,5,7],[4,9,12],[5,6,5],[6,7,6],[7,8,8]] }
  };

  function findEdge(edges, u, v) {
    return edges.find(edge => (edge.u === u && edge.v === v) || (edge.u === v && edge.v === u));
  }

  function loadExample(name) {
    const example = name === "random" ? { count: 8, edges: [] } : examples[name];
    const nodes = [];
    for (let id = 0; id < example.count; id++) {
      const angle = 2 * Math.PI * id / example.count - Math.PI / 2;
      nodes.push({ id, name: `Hub ${String.fromCharCode(65 + id)}`,
        x: 350 + 250 * Math.cos(angle), y: 220 + 160 * Math.sin(angle) });
    }
    const edges = example.edges.map(([u, v, cost]) => ({ u, v, cost }));
    if (name === "random") {
      // Connect every new hub to an earlier hub first: no isolated components.
      for (let v = 1; v < nodes.length; v++) {
        edges.push({ u: Math.floor(Math.random() * v), v, cost: 2 + Math.floor(Math.random() * 18) });
      }
      for (let u = 0; u < nodes.length; u++) {
        for (let v = u + 1; v < nodes.length; v++) {
          if (!findEdge(edges, u, v) && Math.random() < 0.2) {
            edges.push({ u, v, cost: 2 + Math.floor(Math.random() * 18) });
          }
        }
      }
    }
    return { nodes, edges };
  }

  function makeMatrix(nodes, edges) {
    // Hub IDs can have gaps after a deletion. Map each ID to its current row.
    const rows = new Map(nodes.map((node, index) => [node.id, index]));
    const matrix = nodes.map(() => Array(nodes.length).fill(0));
    for (const edge of edges) {
      const u = rows.get(edge.u);
      const v = rows.get(edge.v);
      matrix[u][v] = matrix[v][u] = edge.cost;
    }
    return matrix;
  }

  function prim(nodes, edges, startId) {
    if (!nodes.length) return { connected: false, total: null, steps: [] };
    const matrix = makeMatrix(nodes, edges);
    const visited = nodes.map(() => false);
    const cheapest = nodes.map(() => Infinity);
    const parent = nodes.map(() => -1);
    const start = nodes.findIndex(node => node.id === startId);
    cheapest[start < 0 ? 0 : start] = 0;
    const steps = [];
    let total = 0;

    for (let round = 0; round < nodes.length; round++) {
      let next = -1;
      // Choose the cheapest connection leading outside the visited set.
      for (let v = 0; v < nodes.length; v++) {
        if (!visited[v] && (next === -1 || cheapest[v] < cheapest[next])) next = v;
      }
      if (cheapest[next] === Infinity) return { connected: false, total: null, steps };
      visited[next] = true;
      let edge = null;
      if (parent[next] !== -1) {
        edge = { u: nodes[parent[next]].id, v: nodes[next].id, cost: cheapest[next] };
        total += edge.cost;
      }
      for (let v = 0; v < nodes.length; v++) {
        const cost = matrix[next][v];
        if (!visited[v] && cost > 0 && cost < cheapest[v]) {
          cheapest[v] = cost;
          parent[v] = next;
        }
      }
      // The page plays back these snapshots; it does not change the algorithm.
      steps.push({ nodeId: nodes[next].id, edge, total,
        visited: nodes.filter((node, index) => visited[index]).map(node => node.id) });
    }
    return { connected: true, total, steps };
  }

  function kruskal(nodes, edges) {
    // An independent check on Prim's total: skip edges that create a cycle.
    if (!nodes.length) return null;
    const parent = new Map(nodes.map(node => [node.id, node.id]));
    function find(id) {
      while (id !== parent.get(id)) {
        parent.set(id, parent.get(parent.get(id)));
        id = parent.get(id);
      }
      return id;
    }
    let total = 0;
    let count = 0;
    for (const edge of [...edges].sort((a, b) => a.cost - b.cost)) {
      const u = find(edge.u);
      const v = find(edge.v);
      if (u !== v) { parent.set(u, v); total += edge.cost; count++; }
    }
    return count === nodes.length - 1 ? total : null;
  }

  return { loadExample, findEdge, makeMatrix, prim, kruskal };
})();
