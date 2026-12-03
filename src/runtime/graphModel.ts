/**
 * Pure graph model shared by the worker (validation state) and the UI
 * (replay). ADR-0004, ADR-0009.
 *
 * Undirected edges normalize to A--B. Directed edges are ordered A->B, so both
 * directions can coexist. Weights are optional edge data.
 */

export const NODE_STATES = ["default", "queued", "active", "visited"] as const;
export type NodeState = (typeof NODE_STATES)[number];

export const EDGE_STATES = ["default", "active", "visited"] as const;
export type EdgeState = (typeof EDGE_STATES)[number];

export interface GraphNode {
  id: string;
  label: string;
  state: NodeState;
}

export interface GraphEdge {
  /** Undirected: sorted `A--B`. Directed: ordered `A->B`. */
  id: string;
  source: string;
  target: string;
  label: string;
  state: EdgeState;
  directed: boolean;
  weight?: number;
}

export interface GraphState {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export type GraphCommand =
  | { kind: "addNode"; id: string; label?: string }
  | {
      kind: "addEdge";
      source: string;
      target: string;
      label?: string;
      directed?: boolean;
      weight?: number;
    }
  | { kind: "removeNode"; id: string }
  | { kind: "removeEdge"; source: string; target: string }
  | { kind: "setNodeState"; id: string; state: NodeState }
  | { kind: "setEdgeState"; source: string; target: string; state: EdgeState }
  | { kind: "clear" };

export const emptyGraphState: GraphState = {
  nodes: [],
  edges: [],
};

export function isNodeState(value: unknown): value is NodeState {
  return (
    typeof value === "string" &&
    (NODE_STATES as readonly string[]).includes(value)
  );
}

export function isEdgeState(value: unknown): value is EdgeState {
  return (
    typeof value === "string" &&
    (EDGE_STATES as readonly string[]).includes(value)
  );
}

export function edgeKey(
  source: string,
  target: string,
  directed = false,
): string {
  if (directed) {
    return `${source}->${target}`;
  }

  return source < target ? `${source}--${target}` : `${target}--${source}`;
}

export function findNode(
  state: GraphState,
  id: string,
): GraphNode | undefined {
  return state.nodes.find((node) => node.id === id);
}

/**
 * Looks up one edge. Without `directed`, an exact directed edge wins over the
 * undirected edge so removal and state changes stay predictable (ADR-0009).
 */
export function findEdge(
  state: GraphState,
  source: string,
  target: string,
  directed?: boolean,
): GraphEdge | undefined {
  if (directed !== undefined) {
    const key = edgeKey(source, target, directed);
    return state.edges.find((edge) => edge.id === key);
  }

  return (
    findEdge(state, source, target, true) ??
    findEdge(state, source, target, false)
  );
}

/** Uses the weight as the visible label when no explicit label is given. */
export function resolveEdgeLabel(label?: string, weight?: number): string {
  if (label !== undefined) {
    return label;
  }

  return weight === undefined ? "" : String(weight);
}

/**
 * Applies one command immutably. Invalid commands are no-ops; the recorder is
 * responsible for rejecting invalid API calls before they reach the log.
 */
export function applyCommand(
  state: GraphState,
  command: GraphCommand,
): GraphState {
  switch (command.kind) {
    case "addNode": {
      if (findNode(state, command.id)) {
        return state;
      }

      return {
        nodes: [
          ...state.nodes,
          {
            id: command.id,
            label: command.label ?? command.id,
            state: "default",
          },
        ],
        edges: state.edges,
      };
    }

    case "addEdge": {
      if (command.source === command.target) {
        return state;
      }

      if (
        !findNode(state, command.source) ||
        !findNode(state, command.target)
      ) {
        return state;
      }

      const directed = command.directed ?? false;

      // Identity is exact: A--B, A->B, and B->A are three different edges.
      if (findEdge(state, command.source, command.target, directed)) {
        return state;
      }

      return {
        nodes: state.nodes,
        edges: [
          ...state.edges,
          {
            id: edgeKey(command.source, command.target, directed),
            source: command.source,
            target: command.target,
            label: resolveEdgeLabel(command.label, command.weight),
            state: "default",
            directed,
            ...(command.weight === undefined ? {} : { weight: command.weight }),
          },
        ],
      };
    }

    case "removeNode": {
      if (!findNode(state, command.id)) {
        return state;
      }

      return {
        nodes: state.nodes.filter((node) => node.id !== command.id),
        edges: state.edges.filter(
          (edge) =>
            edge.source !== command.id && edge.target !== command.id,
        ),
      };
    }

    case "removeEdge": {
      const edge = findEdge(state, command.source, command.target);

      if (!edge) {
        return state;
      }

      return {
        nodes: state.nodes,
        edges: state.edges.filter((candidate) => candidate.id !== edge.id),
      };
    }

    case "setNodeState": {
      if (!findNode(state, command.id)) {
        return state;
      }

      return {
        nodes: state.nodes.map((node) =>
          node.id === command.id ? { ...node, state: command.state } : node,
        ),
        edges: state.edges,
      };
    }

    case "setEdgeState": {
      const edge = findEdge(state, command.source, command.target);

      if (!edge) {
        return state;
      }

      return {
        nodes: state.nodes,
        edges: state.edges.map((candidate) =>
          candidate.id === edge.id
            ? { ...candidate, state: command.state }
            : candidate,
        ),
      };
    }

    case "clear":
      return emptyGraphState;
  }
}

export function deriveGraphState(
  commands: readonly GraphCommand[],
): GraphState {
  return commands.reduce(applyCommand, emptyGraphState);
}
