// Optional: node tests.cjs. Uses only Node's built-in modules.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, "network.js"), "utf8") + "\nthis.network = Network;", context);
const network = context.network;

function check(nodes, edges, total) {
  for (const node of nodes) {
    const result = network.prim(nodes, edges, node.id);
    assert.equal(result.total, total);
    assert.equal(result.connected, total !== null);
    if (result.connected) {
      assert.equal(result.steps.filter(step => step.edge).length, nodes.length - 1);
      assert.equal(new Set(result.steps.map(step => step.nodeId)).size, nodes.length);
    }
  }
  assert.equal(network.kruskal(nodes, edges), total);
}
for (const [name, total] of [["regional",35], ["small",20], ["telecom",46]]) {
  const graph = network.loadExample(name);
  check(graph.nodes, graph.edges, total);
  const matrix = network.makeMatrix(graph.nodes, graph.edges);
  matrix.forEach((row, i) => row.forEach((value, j) => assert.equal(value, matrix[j][i])));
  console.log(`PASS: ${name}, every starting hub, MST cost ${total}`);
}
const nodes = [{id:2}, {id:5}, {id:9}];
check(nodes, [{u:2,v:5,cost:4}, {u:2,v:9,cost:2}, {u:5,v:9,cost:1}], 3);
check(nodes, [{u:2,v:5,cost:5}, {u:2,v:9,cost:5}, {u:5,v:9,cost:5}], 10);
check(nodes, [{u:2,v:5,cost:5}], null);
check(nodes, [], null);
check(nodes.slice(0,2), [{u:2,v:5,cost:9}], 9);
check(nodes.slice(0,2), [{u:2,v:5,cost:1.25}], 1.25);
check(nodes.slice(0,1), [], 0);
assert.equal(network.prim([],[],0).total, null);
assert.equal(network.kruskal([],[]), null);
console.log("PASS: triangle, equal weights, disconnected, no edges, two hubs, decimal, single/empty graphs");

// For small graphs, enumerate edge subsets as a separate brute-force oracle.
function bruteForce(nodes, edges) {
  let best = Infinity;
  for (let mask = 0; mask < 2 ** edges.length; mask++) {
    const chosen = edges.filter((edge, i) => mask & (1 << i));
    if (chosen.length !== nodes.length - 1) continue;
    const reached = new Set([nodes[0].id]);
    for (let pass = 0; pass < nodes.length; pass++) {
      for (const edge of chosen) {
        if (reached.has(edge.u)) reached.add(edge.v);
        if (reached.has(edge.v)) reached.add(edge.u);
      }
    }
    if (reached.size === nodes.length) best = Math.min(best, chosen.reduce((sum, edge) => sum + edge.cost, 0));
  }
  return best === Infinity ? null : best;
}
let seed = 42;
function random() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 2 ** 32; }
for (let trial = 0; trial < 40; trial++) {
  const nodes = Array.from({length:4}, (value,id) => ({id}));
  const edges = [];
  for (let u = 0; u < 4; u++) {
    for (let v = u + 1; v < 4; v++) {
      if (random() < 0.7) edges.push({u,v,cost:1 + Math.floor(random() * 15)});
    }
  }
  check(nodes, edges, bruteForce(nodes, edges));
}
console.log("PASS: 40 small graphs compared with exhaustive spanning-tree search");
for (let i = 0; i < 20; i++) {
  const graph = network.loadExample("random");
  const total = network.kruskal(graph.nodes, graph.edges);
  assert.notEqual(total, null);
  check(graph.nodes, graph.edges, total);
}
console.log("PASS: 20 generated connected networks");
