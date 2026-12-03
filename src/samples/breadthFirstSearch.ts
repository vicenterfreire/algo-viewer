/**
 * Preloaded example: breadth-first search on a small undirected graph.
 *
 * The graph API records every call, so the canvas can replay the run in order.
 * Kept as a string (not executed as a module) because it is user-editable code.
 */
export const breadthFirstSearchSample = `// Breadth-first search on a small undirected graph.
// Every graph call is recorded, so the canvas can replay the run.

const nodes = ["A", "B", "C", "D", "E", "F", "G"];
const edges = [
  ["A", "B"],
  ["A", "C"],
  ["B", "D"],
  ["B", "E"],
  ["C", "F"],
  ["C", "G"],
];

for (const id of nodes) {
  graph.addNode(id, { label: id });
}

for (const [from, to] of edges) {
  graph.addEdge(from, to);
}

// Build an adjacency list for the traversal.
const neighbors = new Map(nodes.map((id) => [id, []]));
for (const [from, to] of edges) {
  neighbors.get(from).push(to);
  neighbors.get(to).push(from);
}

const start = "A";
const queue = [start];
const seen = new Set([start]);

graph.setNodeState(start, "queued");
console.log("start: " + start);

while (queue.length > 0) {
  const node = queue.shift();
  graph.setNodeState(node, "active");
  console.log("visit " + node);

  for (const next of neighbors.get(node)) {
    graph.setEdgeState(node, next, "active");
    if (!seen.has(next)) {
      seen.add(next);
      queue.push(next);
      graph.setNodeState(next, "queued");
    }
    graph.setEdgeState(node, next, "visited");
  }

  graph.setNodeState(node, "visited");
}

console.log("done");
`;
