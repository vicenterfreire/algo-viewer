/**
 * Pure graph model shared by the worker (validation state) and the UI
 * (replay). ADR-0004.
 *
 * The MVP graph is undirected and unweighted. Edge identity is normalized so
 * A--B and B--A are the same edge.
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
  /** Normalized key: the two node ids in sorted order. */
  id: string;
  source: string;
  target: string;
  label: string;
  state: EdgeState;
}

export interface GraphState {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export type GraphCommand =
  | { kind: "addNode"; id: string; label?: string }
  | { kind: "addEdge"; source: string; target: string; label?: string }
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

export function edgeKey(source: string, target: string): string {
  return source < target ? `${source}--${target}` : `${target}--${source}`;
}

export function findNode(
  state: GraphState,
  id: string,
): GraphNode | undefined {
  return state.nodes.find((node) => node.id === id);
}

export function findEdge(
  state: GraphState,
  source: string,
  target: string,
): GraphEdge | undefined {
  const key = edgeKey(source, target);
  return state.edges.find((edge) => edge.id === key);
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

      if (findEdge(state, command.source, command.target)) {
        return state;
      }

      return {
        nodes: state.nodes,
        edges: [
          ...state.edges,
          {
            id: edgeKey(command.source, command.target),
            source: command.source,
            target: command.target,
            label: command.label ?? "",
            state: "default",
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
      const key = edgeKey(command.source, command.target);

      if (!state.edges.some((edge) => edge.id === key)) {
        return state;
      }

      return {
        nodes: state.nodes,
        edges: state.edges.filter((edge) => edge.id !== key),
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
      const key = edgeKey(command.source, command.target);

      if (!state.edges.some((edge) => edge.id === key)) {
        return state;
      }

      return {
        nodes: state.nodes,
        edges: state.edges.map((edge) =>
          edge.id === key ? { ...edge, state: command.state } : edge,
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
