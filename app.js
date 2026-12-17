"use strict";

// Page controls and drawing. The mathematical work stays in network.js.
const get = id => document.getElementById(id);
const state = { nodes: [], edges: [], startId: 0, selectedId: null,
  nextId: 0, result: null, step: 0, timer: null };
let editingEdge = null;
let drag = null;
const format = value => value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const money = value => `Rs. ${format(value)} thousand`;
const hubName = id => state.nodes.find(node => node.id === id).name;
const edgeName = edge => `${hubName(edge.u)} — ${hubName(edge.v)}`;

function stopPlayback() {
  clearInterval(state.timer);
  state.timer = null;
  get("play").textContent = "Play";
}

function fillSelect(id, selectedId) {
  const select = get(id);
  select.replaceChildren();
  for (const node of state.nodes) select.add(new Option(node.name, node.id));
  if (state.nodes.some(node => node.id === selectedId)) select.value = selectedId;
  select.disabled = !state.nodes.length;
}

function cancelEdit() {
  editingEdge = null;
  get("from").disabled = !state.nodes.length;
  get("to").disabled = !state.nodes.length;
  get("cancel-edit").hidden = true;
  get("cost").value = "";
}

function updateNetwork(message = "") {
  stopPlayback();
  cancelEdit();
  state.result = Network.prim(state.nodes, state.edges, state.startId);
  state.step = 0;
  fillSelect("start", state.startId);
  fillSelect("from", state.nodes[0]?.id);
  fillSelect("to", state.nodes[1]?.id);
  get("save-edge").disabled = state.nodes.length < 2;
  get("add-hub").disabled = state.nodes.length >= 20;
  get("remove-hub").disabled = state.selectedId === null;
  get("message").textContent = message;
  render();
}

function loadExample() {
  const example = Network.loadExample(get("example").value);
  state.nodes = example.nodes;
  state.edges = example.edges;
  state.startId = state.nodes[0].id;
  state.nextId = state.nodes.length;
  state.selectedId = null;
  updateNetwork("Example loaded. You can change its connections below.");
}

function svgElement(tag, attributes, text) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  if (text !== undefined) element.textContent = text;
  return element;
}

function drawNetwork() {
  const svg = get("diagram");
  svg.replaceChildren();
  const steps = state.result.steps.slice(0, state.step + 1);
  const visited = steps.length ? steps[steps.length - 1].visited : [];
  for (const edge of state.edges) {
    const a = state.nodes.find(node => node.id === edge.u);
    const b = state.nodes.find(node => node.id === edge.v);
    const selected = steps.some(step => step.edge && Network.findEdge([step.edge], edge.u, edge.v));
    svg.append(svgElement("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: selected ? "tree" : "" }));
    const x = (a.x + b.x) / 2;
    const y = (a.y + b.y) / 2;
    const width = Math.max(30, format(edge.cost).length * 9 + 12);
    svg.append(svgElement("rect", { x: x - width / 2, y: y - 11, width, height: 22, rx: 4 }));
    svg.append(svgElement("text", { x, y }, format(edge.cost)));
  }
  for (const node of state.nodes) {
    const classes = `hub ${visited.includes(node.id) ? "visited" : ""} ${node.id === state.selectedId ? "selected" : ""}`;
    const group = svgElement("g", { class: classes, "data-id": node.id,
      transform: `translate(${node.x},${node.y})`, tabindex: 0, role: "button", "aria-label": `Select ${node.name}` });
    group.append(svgElement("circle", { r: 23 }));
    group.append(svgElement("text", {}, node.name.replace("Hub ", "")));
    svg.append(group);
  }
}

function addCell(row, text) {
  const cell = row.insertCell();
  cell.textContent = text;
  return cell;
}

function drawTables() {
  const trace = get("trace");
  trace.replaceChildren();
  state.result.steps.slice(0, state.step + 1).forEach((step, index) => {
    const row = trace.insertRow();
    if (index === state.step) row.className = "current";
    addCell(row, index);
    addCell(row, step.edge ? edgeName(step.edge) : `Start at ${hubName(step.nodeId)}`);
    addCell(row, step.edge ? format(step.edge.cost) : "—");
    addCell(row, format(step.total));
  });
  const edges = get("edges");
  edges.replaceChildren();
  state.edges.forEach((edge, index) => {
    const row = edges.insertRow();
    addCell(row, edgeName(edge));
    addCell(row, format(edge.cost));
    const cell = addCell(row, "");
    for (const action of ["Edit", "Remove"]) {
      const button = document.createElement("button");
      button.textContent = action;
      button.className = "secondary";
      button.dataset.index = index;
      button.dataset.action = action;
      button.setAttribute("aria-label", `${action} ${edgeName(edge)}`);
      cell.append(button);
    }
  });
  if (!state.edges.length) addCell(edges.insertRow(), "No connections yet.");
  const table = get("matrix");
  table.replaceChildren();
  const header = table.createTHead().insertRow();
  for (const text of ["Hub", ...state.nodes.map(node => node.name)]) {
    const cell = document.createElement("th");
    cell.scope = "col"; cell.textContent = text; header.append(cell);
  }
  const body = table.createTBody();
  Network.makeMatrix(state.nodes, state.edges).forEach((values, index) => {
    const row = body.insertRow();
    const label = document.createElement("th");
    label.scope = "row"; label.textContent = state.nodes[index].name; row.append(label);
    values.forEach(value => addCell(row, format(value)));
  });
}

function render() {
  const result = state.result;
  const current = result.steps[state.step];
  const count = state.nodes.length;
  const valid = result.connected && count >= 2;
  const allCost = state.edges.reduce((sum, edge) => sum + edge.cost, 0);
  get("size").textContent = `${count} hubs · ${state.edges.length} available connections`;
  get("step").textContent = current ? `Step ${state.step} of ${result.steps.length - 1}` : "Add hubs to begin";
  get("explanation").textContent = !current ? "Load an example or create a network using the form."
    : current.edge ? `Choose ${edgeName(current.edge)} for ${money(current.edge.cost)}. This is the cheapest edge crossing from the visited set to an unvisited hub.`
    : `Start at ${hubName(current.nodeId)}. No connection has been chosen yet.`;
  get("status").classList.toggle("warning", !valid);
  get("status").textContent = count < 2 ? "Add at least two hubs to plan a network."
    : !result.connected ? "Disconnected: no complete MST exists. The trace shows only the reachable component."
    : state.step === result.steps.length - 1 ? `MST complete: all ${count} hubs are connected with ${count - 1} ${count === 2 ? "connection" : "connections"}.`
    : "Connected network. Use Next or Play to follow the steps.";
  get("current-total").textContent = money(current ? current.total : 0);
  get("mst-total").textContent = valid ? money(result.total) : "Unavailable";
  get("all-total").textContent = money(allCost);
  get("difference").textContent = valid ? `${money(allCost - result.total)} (${format(100 * (allCost - result.total) / allCost)}%)` : "Unavailable";
  const checked = Network.kruskal(state.nodes, state.edges);
  get("check").textContent = valid ? `Kruskal check: ${money(checked)}. ${Math.abs(checked - result.total) < 0.00001 ? "Both algorithms agree." : "The results differ."}`
    : "A complete MST is needed for the independent Kruskal check.";
  get("back").disabled = state.step <= 0;
  get("restart").disabled = state.step <= 0;
  for (const id of ["next", "finish", "play"]) get(id).disabled = !current || state.step >= result.steps.length - 1;
  get("download").disabled = !current;
  drawNetwork();
  drawTables();
}

get("connection-form").addEventListener("submit", event => {
  event.preventDefault();
  const u = Number(get("from").value);
  const v = Number(get("to").value);
  const cost = Number(get("cost").value);
  if (u === v) { get("message").textContent = "Choose two different hubs. Self-loops are not allowed."; return; }
  if (!Number.isFinite(cost) || cost <= 0 || cost > 1e9 || Math.abs(cost * 100 - Math.round(cost * 100)) > 0.0001) {
    get("message").textContent = "Enter a positive cost, at most 1,000,000,000, with up to two decimal places.";
    return;
  }
  const existing = Network.findEdge(state.edges, u, v);
  if (existing && existing !== editingEdge) {
    get("message").textContent = "This connection already exists. Use Edit in the connections table.";
    return;
  }
  if (editingEdge) editingEdge.cost = cost;
  else state.edges.push({ u, v, cost });
  updateNetwork("Connection saved. The algorithm has been recalculated.");
});
get("cancel-edit").addEventListener("click", cancelEdit);
get("edges").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const index = Number(button.dataset.index);
  if (button.dataset.action === "Remove") {
    state.edges.splice(index, 1); updateNetwork("Connection removed.");
  } else {
    stopPlayback();
    editingEdge = state.edges[index];
    get("from").value = editingEdge.u; get("to").value = editingEdge.v;
    get("from").disabled = true; get("to").disabled = true;
    get("cost").value = editingEdge.cost; get("cancel-edit").hidden = false;
    get("message").textContent = `Editing ${edgeName(editingEdge)}.`;
    get("cost").focus();
  }
});
get("add-hub").addEventListener("click", () => {
  if (state.nodes.length >= 20) return;
  let letter = 0;
  while (state.nodes.some(node => node.name === `Hub ${String.fromCharCode(65 + letter)}`)) letter++;
  const id = state.nextId++;
  state.nodes.push({ id, name: `Hub ${String.fromCharCode(65 + letter)}`,
    x: 80 + (letter % 6) * 100, y: 100 + Math.floor(letter / 6) * 85 });
  if (state.nodes.length === 1) state.startId = id;
  state.selectedId = id;
  updateNetwork("Hub added. Connect it using the form.");
});
get("remove-hub").addEventListener("click", () => {
  if (state.selectedId === null) return;
  const id = state.selectedId;
  state.nodes = state.nodes.filter(node => node.id !== id);
  state.edges = state.edges.filter(edge => edge.u !== id && edge.v !== id);
  if (state.startId === id) state.startId = state.nodes[0]?.id ?? 0;
  state.selectedId = null;
  updateNetwork("Hub and its connections removed.");
});

function diagramPoint(event) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(get("diagram").getScreenCTM().inverse());
}
get("diagram").addEventListener("pointerdown", event => {
  const hub = event.target.closest("[data-id]");
  if (!hub) return;
  state.selectedId = Number(hub.dataset.id);
  const node = state.nodes.find(node => node.id === state.selectedId);
  const point = diagramPoint(event);
  drag = { node, dx: node.x - point.x, dy: node.y - point.y };
  get("diagram").setPointerCapture(event.pointerId);
  get("remove-hub").disabled = false;
  drawNetwork();
});
get("diagram").addEventListener("pointermove", event => {
  if (!drag) return;
  const point = diagramPoint(event);
  drag.node.x = Math.max(28, Math.min(672, point.x + drag.dx));
  drag.node.y = Math.max(28, Math.min(412, point.y + drag.dy));
  drawNetwork();
});
get("diagram").addEventListener("pointerup", () => { drag = null; });
get("diagram").addEventListener("pointercancel", () => { drag = null; });
get("diagram").addEventListener("keydown", event => {
  const hub = event.target.closest("[data-id]");
  if (hub && ["Enter", " "].includes(event.key)) {
    event.preventDefault(); state.selectedId = Number(hub.dataset.id);
    get("remove-hub").disabled = false; drawNetwork();
  }
});
get("load").addEventListener("click", loadExample);
get("clear").addEventListener("click", () => {
  state.nodes = []; state.edges = []; state.selectedId = null; state.nextId = 0; state.startId = 0;
  updateNetwork("Network cleared. Add hubs to start again.");
});
get("start").addEventListener("change", () => { state.startId = Number(get("start").value); updateNetwork(); });
function goToStep(step) {
  stopPlayback(); state.step = Math.max(0, Math.min(step, state.result.steps.length - 1)); render();
}
get("back").addEventListener("click", () => goToStep(state.step - 1));
get("next").addEventListener("click", () => goToStep(state.step + 1));
get("finish").addEventListener("click", () => goToStep(state.result.steps.length - 1));
get("restart").addEventListener("click", () => goToStep(0));
get("play").addEventListener("click", () => {
  if (state.timer) { stopPlayback(); return; }
  get("play").textContent = "Pause";
  state.timer = setInterval(() => {
    state.step++;
    if (state.step >= state.result.steps.length - 1) stopPlayback();
    render();
  }, 1000);
});
get("download").addEventListener("click", () => {
  const rows = [["Status", state.result.connected ? "Complete MST" : "Partial trace: disconnected"],
    ["Unit", "Rs. thousand"], ["Step", "Connection", "Cost", "Running total"]];
  state.result.steps.forEach((step, index) => rows.push([index,
    step.edge ? edgeName(step.edge) : `Start at ${hubName(step.nodeId)}`, step.edge?.cost ?? 0, step.total]));
  const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = "network-trace.csv"; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
loadExample();
