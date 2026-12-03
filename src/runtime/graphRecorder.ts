import {
  applyCommand,
  EDGE_STATES,
  emptyGraphState,
  findEdge,
  findNode,
  isEdgeState,
  isNodeState,
  NODE_STATES,
  type EdgeState,
  type GraphCommand,
  type GraphState,
  type NodeState,
} from "./graphModel";

export interface AddNodeOptions {
  label?: string | number;
}

export interface AddEdgeOptions {
  label?: string | number;
  directed?: boolean;
  weight?: number;
}

/** The API exposed to user snippets as `graph`. */
export interface GraphApi {
  addNode(id: string | number, options?: AddNodeOptions): void;
  addEdge(
    source: string | number,
    target: string | number,
    options?: AddEdgeOptions,
  ): void;
  removeNode(id: string | number): void;
  removeEdge(source: string | number, target: string | number): void;
  setNodeState(id: string | number, state: NodeState): void;
  setEdgeState(
    source: string | number,
    target: string | number,
    state: EdgeState,
  ): void;
  clear(): void;
}

export interface GraphRecorder {
  readonly api: GraphApi;
  readonly commands: readonly GraphCommand[];
  readonly state: GraphState;
}

export const NODE_STATE_HELP = NODE_STATES.join(", ");
export const EDGE_STATE_HELP = EDGE_STATES.join(", ");

/**
 * Validates each graph API call and records it in order. Used inside the
 * worker; the command log is the only thing the UI needs. ADR-0004.
 */
export function createGraphRecorder(): GraphRecorder {
  const commands: GraphCommand[] = [];
  let state = emptyGraphState;

  function record(command: GraphCommand): void {
    state = applyCommand(state, command);
    commands.push(command);
  }

  function requireNode(id: string): void {
    if (!findNode(state, id)) {
      throw new Error(`Node "${id}" does not exist. Add it before using it.`);
    }
  }

  function requireEdge(source: string, target: string): void {
    if (!findEdge(state, source, target)) {
      throw new Error(`Edge "${source}" to "${target}" does not exist.`);
    }
  }

  const api: GraphApi = {
    addNode(rawId, options) {
      const id = toNodeId(rawId);

      if (findNode(state, id)) {
        throw new Error(
          `Node "${id}" already exists. Each node id must be unique.`,
        );
      }

      record({
        kind: "addNode",
        id,
        label: toOptionalLabel(options?.label),
      });
    },

    addEdge(rawSource, rawTarget, options) {
      const source = toNodeId(rawSource);
      const target = toNodeId(rawTarget);
      const directed = toDirected(options?.directed);
      const weight = toWeight(options?.weight);

      if (source === target) {
        throw new Error(`Cannot connect node "${source}" to itself.`);
      }

      const missing = [source, target].find((id) => !findNode(state, id));

      if (missing) {
        throw new Error(
          `Cannot connect "${source}" to "${target}": node "${missing}" does not exist yet.`,
        );
      }

      // Identity is exact: A--B, A->B, and B->A are three different edges.
      if (findEdge(state, source, target, directed)) {
        return;
      }

      record({
        kind: "addEdge",
        source,
        target,
        label: toOptionalLabel(options?.label),
        ...(directed ? { directed: true } : {}),
        ...(weight === undefined ? {} : { weight }),
      });
    },

    removeNode(rawId) {
      const id = toNodeId(rawId);
      requireNode(id);
      record({ kind: "removeNode", id });
    },

    removeEdge(rawSource, rawTarget) {
      const source = toNodeId(rawSource);
      const target = toNodeId(rawTarget);
      requireEdge(source, target);
      record({ kind: "removeEdge", source, target });
    },

    setNodeState(rawId, nextState) {
      const id = toNodeId(rawId);
      requireNode(id);

      if (!isNodeState(nextState)) {
        throw new Error(
          `Unknown node state "${String(nextState)}". Use one of: ${NODE_STATE_HELP}.`,
        );
      }

      record({ kind: "setNodeState", id, state: nextState });
    },

    setEdgeState(rawSource, rawTarget, nextState) {
      const source = toNodeId(rawSource);
      const target = toNodeId(rawTarget);
      requireEdge(source, target);

      if (!isEdgeState(nextState)) {
        throw new Error(
          `Unknown edge state "${String(nextState)}". Use one of: ${EDGE_STATE_HELP}.`,
        );
      }

      record({ kind: "setEdgeState", source, target, state: nextState });
    },

    clear() {
      if (state.nodes.length === 0 && state.edges.length === 0) {
        return;
      }

      record({ kind: "clear" });
    },
  };

  return {
    api,
    commands,
    get state() {
      return state;
    },
  };
}

function toNodeId(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") {
    const id = String(value).trim();

    if (id.length > 0) {
      return id;
    }
  }

  throw new Error("Node ids must be a non-empty string or number.");
}

function toOptionalLabel(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  return String(value);
}

function toDirected(value: unknown): boolean {
  if (value === undefined || value === null) {
    return false;
  }

  if (typeof value !== "boolean") {
    throw new Error('The "directed" option must be true or false.');
  }

  return value;
}

function toWeight(value: unknown): number | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error('The "weight" option must be a finite number, e.g. 4.');
  }

  return value;
}
