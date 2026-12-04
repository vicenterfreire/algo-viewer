import { edgeKey, type GraphCommand } from "../runtime/graphModel";
import type { Point, PositionMap } from "./layout";

export interface SketchNode {
  id: string;
  position: Point;
}

export interface SketchEdge {
  source: string;
  target: string;
}

export interface SketchDocument {
  nodes: SketchNode[];
  edges: SketchEdge[];
}

/**
 * Sketch history is separate from editor/run history: code remains the source
 * of truth for runs. ADR-0010.
 */
export interface SketchState {
  present: SketchDocument;
  past: SketchDocument[];
  future: SketchDocument[];
}

export type SketchAction =
  | { type: "addNode"; position: Point }
  | { type: "addEdge"; source: string; target: string }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "clear" };

const LETTER_IDS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

export function createSketchState(): SketchState {
  return { present: { nodes: [], edges: [] }, past: [], future: [] };
}

export function sketchReducer(
  state: SketchState,
  action: SketchAction,
): SketchState {
  switch (action.type) {
    case "addNode": {
      const document = state.present;
      return commit(state, {
        nodes: [
          ...document.nodes,
          {
            id: nextNodeId(document.nodes),
            position: roundPoint(action.position),
          },
        ],
        edges: document.edges,
      });
    }

    case "addEdge": {
      const document = state.present;
      const { source, target } = action;

      if (
        source === target ||
        !hasNode(document, source) ||
        !hasNode(document, target)
      ) {
        return state;
      }

      const key = edgeKey(source, target);

      if (document.edges.some((edge) => edgeKey(edge.source, edge.target) === key)) {
        return state;
      }

      return commit(state, {
        nodes: document.nodes,
        edges: [...document.edges, { source, target }],
      });
    }

    case "undo": {
      const previous = state.past.at(-1);

      if (!previous) {
        return state;
      }

      return {
        present: previous,
        past: state.past.slice(0, -1),
        future: [state.present, ...state.future],
      };
    }

    case "redo": {
      const [next, ...remaining] = state.future;

      if (!next) {
        return state;
      }

      return {
        present: next,
        past: [...state.past, state.present],
        future: remaining,
      };
    }

    case "clear": {
      if (state.present.nodes.length === 0 && state.present.edges.length === 0) {
        return state;
      }

      return commit(state, { nodes: [], edges: [] });
    }
  }
}

export function toSketchPositions(state: SketchState): PositionMap {
  return new Map(
    state.present.nodes.map((node) => [node.id, node.position] as const),
  );
}

export function toSketchCommands(state: SketchState): GraphCommand[] {
  return [
    ...state.present.nodes.map(
      (node): GraphCommand => ({ kind: "addNode", id: node.id }),
    ),
    ...state.present.edges.map(
      (edge): GraphCommand => ({
        kind: "addEdge",
        source: edge.source,
        target: edge.target,
      }),
    ),
  ];
}

/** Emits plain, editable graph API calls; no placement or hidden metadata. */
export function generateSketchCode(state: SketchState): string {
  return toSketchCommands(state)
    .map(commandToCode)
    .join("\n");
}

function commit(state: SketchState, present: SketchDocument): SketchState {
  return {
    present,
    past: [...state.past, state.present],
    future: [],
  };
}

function hasNode(document: SketchDocument, id: string): boolean {
  return document.nodes.some((node) => node.id === id);
}

function nextNodeId(nodes: readonly SketchNode[]): string {
  const used = new Set(nodes.map((node) => node.id));
  const freeLetter = LETTER_IDS.find((id) => !used.has(id));

  if (freeLetter) {
    return freeLetter;
  }

  let index = LETTER_IDS.length + 1;

  while (used.has(`N${index}`)) {
    index += 1;
  }

  return `N${index}`;
}

function roundPoint(point: Point): Point {
  return { x: Math.round(point.x), y: Math.round(point.y) };
}

function commandToCode(command: GraphCommand): string {
  switch (command.kind) {
    case "addNode":
      return `graph.addNode(${JSON.stringify(command.id)});`;
    case "addEdge":
      return `graph.addEdge(${JSON.stringify(command.source)}, ${JSON.stringify(
        command.target,
      )});`;
    default:
      return "";
  }
}
