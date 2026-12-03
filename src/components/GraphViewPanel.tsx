import { useEffect, useRef } from "react";
import type { GraphCommand } from "../runtime/graphModel";
import { GraphRenderer } from "../visualization/graphRenderer";
import { collectNodeIds, computeRadialLayout } from "../visualization/layout";
import {
  clampStep,
  formatStepLabel,
  type PlaybackState,
} from "../visualization/player";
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
}

/**
 * Right panel: owns the Cytoscape instance and renders the command prefix
 * selected by the playback cursor. ADR-0002, ADR-0005, ADR-0008.
 */
export function GraphViewPanel({
  run,
  playback,
  onPlayPause,
  onStepBack,
  onStepForward,
  onSeek,
}: GraphViewPanelProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<GraphRenderer | null>(null);
  const renderedCursorRef = useRef(0);
  const runIdRef = useRef<number | null>(null);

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
  }, [run, playback.step]);

  const totalSteps = run?.commands.length ?? 0;
  const step = clampStep(playback.step, totalSteps);
  const stepLabel = run ? formatStepLabel(step, totalSteps) : "no run yet";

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
        </div>
      </div>

      <div className="graph-canvas">
        <div
          className="graph-canvas__cy"
          ref={hostRef}
          role="img"
          aria-label="Graph canvas"
        />

        {totalSteps === 0 ? (
          <div className="graph-empty">
            <GraphSketch />
            <div>
              <h2 className="graph-empty__title">
                {run ? "Nothing drawn yet" : "No graph yet"}
              </h2>
              <p className="graph-empty__text">
                {run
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
        disabled={!run || totalSteps === 0}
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
