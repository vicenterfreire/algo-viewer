import { useEffect, useRef, useState } from "react";
import type { GraphCommand } from "../runtime/graphModel";
import { GraphRenderer } from "../visualization/graphRenderer";
import { collectNodeIds, computeRadialLayout } from "../visualization/layout";
import { stepDelayMs } from "../visualization/replay";

export interface GraphRun {
  id: number;
  commands: GraphCommand[];
}

interface GraphViewPanelProps {
  run: GraphRun | null;
}

/**
 * Right panel: owns the Cytoscape instance and replays one run's command log
 * with a stable layout. ADR-0002, ADR-0005.
 */
export function GraphViewPanel({ run }: GraphViewPanelProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<GraphRenderer | null>(null);
  const [shownSteps, setShownSteps] = useState(0);
  const [isReplaying, setIsReplaying] = useState(false);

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

    renderer.reset();
    setShownSteps(0);

    if (!run || run.commands.length === 0) {
      renderer.setPositions(new Map());
      setIsReplaying(false);
      return;
    }

    renderer.setPositions(computeRadialLayout(collectNodeIds(run.commands)));
    renderer.fit();
    setIsReplaying(true);

    const delay = stepDelayMs(run.commands.length);
    let index = 0;
    let timer = 0;
    let cancelled = false;

    const playNext = () => {
      if (cancelled) {
        return;
      }

      const command = run.commands[index];

      if (!command) {
        setIsReplaying(false);
        return;
      }

      renderer.applyCommand(command);
      index += 1;
      setShownSteps(index);
      timer = window.setTimeout(playNext, delay);
    };

    timer = window.setTimeout(playNext, 100);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [run]);

  const totalSteps = run?.commands.length ?? 0;
  const stepLabel = !run
    ? "no run yet"
    : isReplaying
      ? `${shownSteps} / ${totalSteps} steps`
      : `${totalSteps} ${totalSteps === 1 ? "step" : "steps"}`;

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
