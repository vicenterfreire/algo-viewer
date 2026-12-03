import { useEffect, useRef, useState } from "react";
import { ApiReference } from "./components/ApiReference";
import { CodeEditorPanel } from "./components/CodeEditorPanel";
import { ConsolePanel } from "./components/ConsolePanel";
import { GraphViewPanel, type GraphRun } from "./components/GraphViewPanel";
import { breadthFirstSearchSample } from "./samples/breadthFirstSearch";
import type { ConsoleEntry, RuntimeError } from "./runtime/protocol";
import { runInSandbox } from "./runtime/runner";
import { formatDuration } from "./utils/format";

type RunState =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "done"; durationMs: number; steps: number }
  | { kind: "error"; error: RuntimeError; durationMs: number };

export default function App() {
  const [code, setCode] = useState(breadthFirstSearchSample);
  const [runState, setRunState] = useState<RunState>({ kind: "idle" });
  const [graphRun, setGraphRun] = useState<GraphRun | null>(null);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const nextRunId = useRef(0);

  const isRunning = runState.kind === "running";

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const handleRun = async () => {
    if (isRunning) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setRunState({ kind: "running" });
    setLogs([]);

    try {
      const result = await runInSandbox(code, {
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      setLogs(result.logs);

      if (result.error) {
        setRunState({
          kind: "error",
          error: result.error,
          durationMs: result.durationMs,
        });
        return;
      }

      nextRunId.current += 1;
      setGraphRun({ id: nextRunId.current, commands: result.commands });
      setRunState({
        kind: "done",
        durationMs: result.durationMs,
        steps: result.commands.length,
      });
    } catch {
      if (controller.signal.aborted) {
        return;
      }

      setRunState({
        kind: "error",
        error: {
          message: "The sandbox failed unexpectedly. Try running again.",
        },
        durationMs: 0,
      });
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-mark__dot brand-mark__dot--one" />
            <span className="brand-mark__dot brand-mark__dot--two" />
            <span className="brand-mark__dot brand-mark__dot--three" />
          </span>
          <div className="brand__text">
            <h1 className="brand__title">
              algo<span>viewer</span>
            </h1>
            <p className="brand__tagline">write JavaScript · watch the graph</p>
          </div>
        </div>

        <div className="header-actions">
          <div
            className={`status status--${runState.kind}`}
            role="status"
            aria-live="polite"
            title={describeRunState(runState)}
          >
            <span className="status__dot" aria-hidden="true" />
            <span className="status__text">{describeRunState(runState)}</span>
          </div>

          <button
            type="button"
            className="button button--primary"
            onClick={() => {
              void handleRun();
            }}
            disabled={isRunning}
            aria-busy={isRunning}
          >
            {isRunning ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Running…
              </>
            ) : (
              "Run"
            )}
          </button>
        </div>
      </header>

      <main className="workspace">
        <div className="workspace__column">
          <CodeEditorPanel
            value={code}
            onChange={setCode}
            onRun={handleRun}
          >
            <ApiReference />
          </CodeEditorPanel>

          <ConsolePanel
            logs={logs}
            error={runState.kind === "error" ? runState.error : undefined}
            isRunning={isRunning}
            hasRun={runState.kind === "done" || runState.kind === "error"}
          />
        </div>

        <GraphViewPanel run={graphRun} />
      </main>
    </div>
  );
}

function describeRunState(state: RunState): string {
  switch (state.kind) {
    case "idle":
      return "Ready";
    case "running":
      return "Running";
    case "done":
      return `Done in ${formatDuration(state.durationMs)} · ${state.steps} ${
        state.steps === 1 ? "step" : "steps"
      }`;
    case "error":
      return `Stopped after ${formatDuration(state.durationMs)}`;
  }
}
