/**
 * Preloaded example: Dijkstra's shortest path on a small directed, weighted
 * graph. Demonstrates the ADR-0009 edge options.
 *
 * Kept as a string (not executed as a module) because it is user-editable code.
 */
export const dijkstraSample = `// Dijkstra's shortest path on a directed, weighted graph.
// Every graph call is recorded, so the canvas can replay the run.

const nodes = ["A", "B", "C", "D", "E"];
const edges = [
  ["A", "B", 4],
  ["A", "C", 2],
  ["C", "B", 1],
  ["B", "D", 5],
  ["C", "D", 8],
  ["D", "E", 3],
];

for (const id of nodes) {
  graph.addNode(id, { label: id });
}

for (const [from, to, weight] of edges) {
  graph.addEdge(from, to, { directed: true, weight });
}

// Build an adjacency list for the directed graph.
const neighbors = new Map(nodes.map((id) => [id, []]));
for (const [from, to, weight] of edges) {
  neighbors.get(from).push([to, weight]);
}

const start = "A";
const distances = new Map(nodes.map((id) => [id, Infinity]));
const unvisited = new Set(nodes);

distances.set(start, 0);
graph.setNodeState(start, "queued");
console.log("start: " + start);

while (unvisited.size > 0) {
  let current = null;

  for (const id of unvisited) {
    if (current === null || distances.get(id) < distances.get(current)) {
      current = id;
    }
  }

  if (current === null || distances.get(current) === Infinity) {
    break;
  }

  unvisited.delete(current);
  graph.setNodeState(current, "active");
  console.log(current + ": distance " + distances.get(current));

  for (const [next, weight] of neighbors.get(current)) {
    if (!unvisited.has(next)) {
      continue;
    }

    graph.setEdgeState(current, next, "active");
    const candidate = distances.get(current) + weight;

    if (candidate < distances.get(next)) {
      distances.set(next, candidate);
      graph.setNodeState(next, "queued");
      console.log("  relax " + current + " -> " + next + ": " + candidate);
    }

    graph.setEdgeState(current, next, "visited");
  }

  graph.setNodeState(current, "visited");
}

console.log("done");
`;
