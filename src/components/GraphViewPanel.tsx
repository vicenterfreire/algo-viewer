import { useEffect, useReducer, useRef, useState } from "react";
import type { GraphCommand } from "../runtime/graphModel";
import {
  GraphRenderer,
  type SketchInteractionHandlers,
} from "../visualization/graphRenderer";
import { collectNodeIds, computeRadialLayout } from "../visualization/layout";
import {
  clampStep,
  formatStepLabel,
  type PlaybackState,
} from "../visualization/player";
import {
  createSketchState,
  generateSketchCode,
  sketchReducer,
  toSketchCommands,
  toSketchPositions,
} from "../visualization/sketch";
import { PlaybackControls } from "./PlaybackControls";

export interface GraphRun {
  id: number;
  commands: GraphCommand[];
}

interface GraphViewPanelProps {
  run: GraphRun | null;
  playback: PlaybackState;
  onPlayPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSeek: (step: number) => void;
  onInsertCode: (code: string) => void;
}

/**
 * Right panel: owns the Cytoscape instance and renders the command prefix
 * selected by the playback cursor. Sketch mode draws a separate local graph
 * and only emits code on demand. ADR-0002, ADR-0005, ADR-0008, ADR-0010.
 */
export function GraphViewPanel({
  run,
  playback,
  onPlayPause,
  onStepBack,
  onStepForward,
  onSeek,
  onInsertCode,
}: GraphViewPanelProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<GraphRenderer | null>(null);
  const renderedCursorRef = useRef(0);
  const runIdRef = useRef<number | null>(null);
  const wasSketchingRef = useRef(false);
  const [isSketching, setIsSketching] = useState(false);
  const [sketch, dispatchSketch] = useReducer(
    sketchReducer,
    undefined,
    createSketchState,
  );
  const [sketchNotice, setSketchNotice] = useState<string | null>(null);

  useEffect(() => {
    const host = hostRef.current;

    if (!host) {
      return;
    }

    const renderer = new GraphRenderer(host);
    rendererRef.current = renderer;

    const observer = new ResizeObserver(() => {
      renderer.handleResize();
    });
    observer.observe(host);

    return () => {
      observer.disconnect();
      renderer.destroy();
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    const renderer = rendererRef.current;

    if (!renderer) {
      return;
    }

    if (!isSketching) {
      renderer.setSketchHandlers(null);
      return;
    }

    const handlers: SketchInteractionHandlers = {
      onCanvasTap(position) {
        dispatchSketch({ type: "addNode", position });
      },
      onNodeDragEnd(source, target) {
        if (target) {
          dispatchSketch({ type: "addEdge", source, target });
        }
      },
    };

    renderer.setSketchHandlers(handlers);

    return () => {
      renderer.setSketchHandlers(null);
    };
  }, [isSketching]);

  useEffect(() => {
    const renderer = rendererRef.current;

    if (!renderer || isSketching) {
      return;
    }

    if (!run) {
      renderer.reset();
      renderer.setPositions(new Map());
      renderedCursorRef.current = 0;
      runIdRef.current = null;
      return;
    }

    if (runIdRef.current !== run.id) {
      renderer.reset();
      renderer.setPositions(computeRadialLayout(collectNodeIds(run.commands)));
      renderer.fit();
      renderedCursorRef.current = 0;
      runIdRef.current = run.id;
    }

    const cursor = clampStep(playback.step, run.commands.length);
    const rendered = renderedCursorRef.current;

    if (cursor === rendered) {
      return;
    }

    if (cursor > rendered) {
      for (let index = rendered; index < cursor; index += 1) {
        renderer.applyCommand(run.commands[index]);
      }
    } else {
      renderer.reset();

      for (let index = 0; index < cursor; index += 1) {
        renderer.applyCommand(run.commands[index]);
      }
    }

    renderedCursorRef.current = cursor;
  }, [isSketching, run, playback.step]);

  useEffect(() => {
    const renderer = rendererRef.current;
    const wasSketching = wasSketchingRef.current;
    wasSketchingRef.current = isSketching;

    if (!renderer || !isSketching) {
      return;
    }

    renderer.reset();
    renderer.setPositions(toSketchPositions(sketch));

    for (const command of toSketchCommands(sketch)) {
      renderer.applyCommand(command);
    }

    renderedCursorRef.current = -1;
    runIdRef.current = null;

    if (!wasSketching && sketch.present.nodes.length > 0) {
      renderer.fit();
    }
  }, [isSketching, sketch]);

  const totalSteps = run?.commands.length ?? 0;
  const step = clampStep(playback.step, totalSteps);
  const stepLabel = run ? formatStepLabel(step, totalSteps) : "no run yet";
  const sketchHasContent =
    sketch.present.nodes.length > 0 || sketch.present.edges.length > 0;
  const showEmptyState =
    isSketching ? sketch.present.nodes.length === 0 : totalSteps === 0;

  const handleToggleSketch = () => {
    setIsSketching((current) => !current);
    setSketchNotice(null);
  };

  const handleInsertSketch = () => {
    const code = generateSketchCode(sketch);

    if (code.length === 0) {
      return;
    }

    onInsertCode(code);
    setSketchNotice("Added below your code. Review ids before running.");
  };

  return (
    <section className="panel panel--graph" aria-label="Graph view">
      <div className="panel__header panel__header--graph">
        <span className="panel__tab">graph</span>
        <div className="graph-meta">
          <ul className="legend" aria-label="Node states">
            <li className="legend__item">
              <span className="legend__dot legend__dot--default" />
              default
            </li>
            <li className="legend__item">
              <span className="legend__dot legend__dot--queued" />
              queued
            </li>
            <li className="legend__item">
              <span className="legend__dot legend__dot--active" />
              active
            </li>
            <li className="legend__item">
              <span className="legend__dot legend__dot--visited" />
              visited
            </li>
          </ul>
          <span className="graph-steps">{stepLabel}</span>
          <button
            type="button"
            className={`graph-mode${isSketching ? " graph-mode--active" : ""}`}
            onClick={handleToggleSketch}
            aria-pressed={isSketching}
            aria-label="Toggle sketch mode"
          >
            Sketch
          </button>
        </div>
      </div>

      {isSketching ? (
        <div className="sketch-bar" role="toolbar" aria-label="Sketch tools">
          <span className="sketch-bar__hint">
            click to add · drag node to node
          </span>
          <div className="sketch-bar__actions">
            <button
              type="button"
              className="sketch-button"
              onClick={() => dispatchSketch({ type: "undo" })}
              disabled={sketch.past.length === 0}
            >
              Undo
            </button>
            <button
              type="button"
              className="sketch-button"
              onClick={() => dispatchSketch({ type: "redo" })}
              disabled={sketch.future.length === 0}
            >
              Redo
            </button>
            <button
              type="button"
              className="sketch-button"
              onClick={() => dispatchSketch({ type: "clear" })}
              disabled={!sketchHasContent}
            >
              Clear
            </button>
            <button
              type="button"
              className="sketch-button sketch-button--insert"
              onClick={handleInsertSketch}
              disabled={sketch.present.nodes.length === 0}
            >
              Insert into editor
            </button>
          </div>
          {sketchNotice ? (
            <span className="sketch-bar__notice" role="status">
              {sketchNotice}
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        className={`graph-canvas${isSketching ? " graph-canvas--sketch" : ""}`}
      >
        <div
          className="graph-canvas__cy"
          ref={hostRef}
          role="img"
          aria-label={isSketching ? "Sketch graph canvas" : "Graph canvas"}
        />

        {showEmptyState ? (
          <div className="graph-empty">
            <GraphSketch />
            <div>
              <h2 className="graph-empty__title">
                {isSketching
                  ? "Sketch a graph"
                  : run
                    ? "Nothing drawn yet"
                    : "No graph yet"}
              </h2>
              <p className="graph-empty__text">
                {isSketching
                  ? "Click empty canvas to add a node. Drag from one node to another to connect them."
                  : run
                    ? "This run did not call the graph API. Try addNode() and addEdge()."
                    : "Run the sample to watch a graph grow. Your code builds the nodes and edges."}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <PlaybackControls
        step={step}
        totalSteps={totalSteps}
        isPlaying={playback.isPlaying}
        disabled={isSketching || !run || totalSteps === 0}
        onPlayPause={onPlayPause}
        onStepBack={onStepBack}
        onStepForward={onStepForward}
        onSeek={onSeek}
      />
    </section>
  );
}

function GraphSketch() {
  return (
    <svg
      className="graph-empty__art"
      width="112"
      height="72"
      viewBox="0 0 112 72"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M23 19 55 36 91 17M55 36l8 24"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="23"
        cy="19"
        r="7"
        fill="#232833"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="91"
        cy="17"
        r="7"
        fill="#232833"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="55"
        cy="36"
        r="8"
        fill="#232833"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="63"
        cy="60"
        r="6"
        fill="#232833"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
