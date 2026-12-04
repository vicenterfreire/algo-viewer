import cytoscape from "cytoscape";
import {
  edgeKey,
  resolveEdgeLabel,
  type GraphCommand,
} from "../runtime/graphModel";
import {
  computeViewport,
  type Point,
  type PositionMap,
  type Viewport,
} from "./layout";

const EDGE_ELEMENT_PREFIX = "edge:";

export interface SketchInteractionHandlers {
  onCanvasTap: (position: Point) => void;
  onNodeDragEnd: (source: string, target: string | undefined) => void;
}

const graphStyles: cytoscape.StylesheetJson = [
  {
    selector: "node",
    style: {
      "background-color": "#2b303b",
      "border-width": 2,
      "border-color": "#465063",
      width: 44,
      height: 44,
      label: "data(label)",
      color: "#e8ecf3",
      "font-family": "JetBrains Mono, Cascadia Code, Consolas, monospace",
      "font-size": 12,
      "text-valign": "center",
      "text-halign": "center",
      "text-wrap": "wrap",
      "text-max-width": "76px",
      "transition-property": "background-color, border-color, color",
      "transition-duration": 180,
    },
  },
  {
    selector: "node[state = 'queued']",
    style: {
      "background-color": "#2c3c5e",
      "border-color": "#7ea7ff",
      color: "#dbe6ff",
    },
  },
  {
    selector: "node[state = 'active']",
    style: {
      "background-color": "#f2b263",
      "border-color": "#ffd08a",
      color: "#2a1d0b",
    },
  },
  {
    selector: "node[state = 'visited']",
    style: {
      "background-color": "#2f8f83",
      "border-color": "#5bd6c4",
      color: "#eafffb",
    },
  },
  {
    selector: "node.sketch-source",
    style: {
      "background-color": "#2c3c5e",
      "border-color": "#5bd6c4",
      "border-width": 3,
      color: "#eafffb",
    },
  },
  {
    selector: "edge",
    style: {
      width: 2,
      "line-color": "#3a4352",
      "curve-style": "bezier",
      "target-arrow-shape": "none",
      label: "data(label)",
      color: "#9aa4b5",
      "font-family": "JetBrains Mono, Cascadia Code, Consolas, monospace",
      "font-size": 10,
      "text-background-color": "#171a20",
      "text-background-opacity": 0.85,
      "text-background-padding": "2px",
      "transition-property": "line-color, width, target-arrow-color",
      "transition-duration": 180,
    },
  },
  {
    selector: "edge[state = 'active']",
    style: {
      "line-color": "#f2b263",
      width: 3,
    },
  },
  {
    selector: "edge[state = 'visited']",
    style: {
      "line-color": "#5bd6c4",
      width: 2.5,
    },
  },
  {
    selector: "edge.directed",
    style: {
      "target-arrow-shape": "triangle",
      "target-arrow-color": "#3a4352",
      "arrow-scale": 0.8,
    },
  },
  {
    selector: "edge.directed[state = 'active']",
    style: {
      "target-arrow-color": "#f2b263",
    },
  },
  {
    selector: "edge.directed[state = 'visited']",
    style: {
      "target-arrow-color": "#5bd6c4",
    },
  },
];

/**
 * Thin Cytoscape adapter. All graph semantics live in the command log and the
 * pure reducer; this class mirrors commands and reports sketch gestures.
 * ADR-0002, ADR-0010.
 */
export class GraphRenderer {
  private readonly cy: cytoscape.Core;
  private positions: PositionMap = new Map();
  private sketchHandlers: SketchInteractionHandlers | null = null;
  private dragSource: string | null = null;

  constructor(container: HTMLElement) {
    this.cy = cytoscape({
      container,
      elements: [],
      style: graphStyles,
      layout: { name: "preset" },
      minZoom: 0.2,
      maxZoom: 2.5,
      wheelSensitivity: 0.2,
      boxSelectionEnabled: false,
      autoungrabify: true,
    });

    this.cy.on("tap", (event) => {
      if (!this.sketchHandlers || event.target !== this.cy) {
        return;
      }

      this.sketchHandlers.onCanvasTap(event.position);
    });

    this.cy.on("tapstart", "node", (event) => {
      if (!this.sketchHandlers) {
        return;
      }

      this.dragSource = event.target.id();
      event.target.addClass("sketch-source");
    });

    this.cy.on("tapend", (event) => {
      if (!this.sketchHandlers || !this.dragSource) {
        return;
      }

      const source = this.dragSource;
      this.dragSource = null;
      this.cy.nodes(".sketch-source").removeClass("sketch-source");

      const target =
        event.target !== this.cy && event.target.isNode()
          ? event.target.id()
          : undefined;

      this.sketchHandlers.onNodeDragEnd(source, target);
    });
  }

  setSketchHandlers(handlers: SketchInteractionHandlers | null): void {
    this.sketchHandlers = handlers;

    if (!handlers) {
      this.dragSource = null;
      this.cy.nodes(".sketch-source").removeClass("sketch-source");
    }
  }

  setPositions(positions: PositionMap): void {
    this.positions = positions;
  }

  reset(): void {
    this.cy.elements().remove();
  }

  fit(): void {
    const viewport = computeViewport(this.positions, {
      width: this.cy.width(),
      height: this.cy.height(),
    });

    this.applyViewport(viewport);
  }

  handleResize(): void {
    this.cy.resize();
    this.fit();
  }

  applyCommand(command: GraphCommand): void {
    switch (command.kind) {
      case "addNode": {
        if (this.cy.getElementById(command.id).nonempty()) {
          return;
        }

        this.cy.add({
          group: "nodes",
          data: {
            id: command.id,
            label: command.label ?? command.id,
            state: "default",
          },
          position: this.positions.get(command.id) ?? { x: 0, y: 0 },
        });
        return;
      }

      case "addEdge": {
        const directed = command.directed ?? false;
        const id = edgeElementId(command.source, command.target, directed);

        if (this.cy.getElementById(id).nonempty()) {
          return;
        }

        if (
          this.cy.getElementById(command.source).empty() ||
          this.cy.getElementById(command.target).empty()
        ) {
          return;
        }

        this.cy.add({
          group: "edges",
          classes: directed ? "directed" : "",
          data: {
            id,
            source: command.source,
            target: command.target,
            label: resolveEdgeLabel(command.label, command.weight),
            state: "default",
          },
        });
        return;
      }

      case "removeNode":
        this.cy.getElementById(command.id).remove();
        return;

      case "removeEdge":
        this.resolveEdge(command.source, command.target).remove();
        return;

      case "setNodeState":
        this.cy.getElementById(command.id).data("state", command.state);
        return;

      case "setEdgeState":
        this.resolveEdge(command.source, command.target).data(
          "state",
          command.state,
        );
        return;

      case "clear":
        this.cy.elements().remove();
        return;
    }
  }

  destroy(): void {
    this.cy.destroy();
  }

  /** Matches the model: a directed edge wins over the undirected edge. */
  private resolveEdge(
    source: string,
    target: string,
  ): cytoscape.CollectionReturnValue {
    const directed = this.cy.getElementById(
      edgeElementId(source, target, true),
    );

    if (directed.nonempty()) {
      return directed;
    }

    return this.cy.getElementById(edgeElementId(source, target, false));
  }

  private applyViewport(viewport: Viewport): void {
    this.cy.viewport(viewport);
  }
}

function edgeElementId(
  source: string,
  target: string,
  directed: boolean,
): string {
  return `${EDGE_ELEMENT_PREFIX}${edgeKey(source, target, directed)}`;
}
