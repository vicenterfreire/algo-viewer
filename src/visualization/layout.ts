import type { GraphCommand } from "../runtime/graphModel";

export interface Point {
  x: number;
  y: number;
}

export interface CanvasSize {
  width: number;
  height: number;
}

export interface Viewport {
  zoom: number;
  pan: Point;
}

export type PositionMap = ReadonlyMap<string, Point>;

const MIN_RADIUS = 130;
const RADIUS_PER_NODE = 24;
const RADIUS_BASE = 48;
const MIN_ZOOM = 0.35;
const MAX_ZOOM = 1.3;
const FIT_PADDING = 64;
const EMPTY_VIEWPORT_ZOOM = 1;

/** Every node id that ever appears in the log, in first-add order. */
export function collectNodeIds(
  commands: readonly GraphCommand[],
): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];

  for (const command of commands) {
    if (command.kind !== "addNode" || seen.has(command.id)) {
      continue;
    }

    seen.add(command.id);
    ids.push(command.id);
  }

  return ids;
}

/**
 * Deterministic radial layout: stable positions for every node that appears
 * during a run, so replay never re-layouts mid-animation. ADR-0002.
 */
export function computeRadialLayout(
  nodeIds: readonly string[],
): PositionMap {
  const positions = new Map<string, Point>();

  if (nodeIds.length === 0) {
    return positions;
  }

  if (nodeIds.length === 1) {
    positions.set(nodeIds[0], { x: 0, y: 0 });
    return positions;
  }

  const radius = Math.max(
    MIN_RADIUS,
    RADIUS_BASE + nodeIds.length * RADIUS_PER_NODE,
  );

  nodeIds.forEach((id, index) => {
    const angle = (index / nodeIds.length) * Math.PI * 2 - Math.PI / 2;
    positions.set(id, {
      x: Math.round(Math.cos(angle) * radius),
      y: Math.round(Math.sin(angle) * radius),
    });
  });

  return positions;
}

/**
 * Centers the full position map inside the canvas and clamps the zoom so a
 * two-node graph is not blown up and a large one stays readable.
 */
export function computeViewport(
  positions: PositionMap,
  size: CanvasSize,
  padding = FIT_PADDING,
): Viewport {
  const points = [...positions.values()];
  const { width, height } = size;

  if (points.length === 0 || width <= 0 || height <= 0) {
    return {
      zoom: EMPTY_VIEWPORT_ZOOM,
      pan: { x: width / 2, y: height / 2 },
    };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const point of points) {
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y);
    maxY = Math.max(maxY, point.y);
  }

  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);
  const availableWidth = Math.max(width - padding * 2, 1);
  const availableHeight = Math.max(height - padding * 2, 1);

  const zoom = clamp(
    Math.min(availableWidth / spanX, availableHeight / spanY),
    MIN_ZOOM,
    MAX_ZOOM,
  );

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  return {
    zoom,
    pan: {
      x: width / 2 - centerX * zoom,
      y: height / 2 - centerY * zoom,
    },
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
