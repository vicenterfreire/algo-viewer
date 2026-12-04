import { useEffect, useMemo, useRef, useState } from "react";
import { ApiReference } from "./components/ApiReference";
import {
  CodeEditorPanel,
  type CodeEditorHandle,
} from "./components/CodeEditorPanel";
import { ConsolePanel } from "./components/ConsolePanel";
import { GraphViewPanel, type GraphRun } from "./components/GraphViewPanel";
import {
  defaultSample,
  findSample,
  samples,
  type SampleId,
} from "./samples";
import type { ConsoleEntry, RuntimeError } from "./runtime/protocol";
import { runInSandbox } from "./runtime/runner";
import { formatDuration } from "./utils/format";
import {
  isAtEnd,
  stepBack,
  stepForward,
  visibleConsoleLogs,
  type PlaybackState,
} from "./visualization/player";
import { stepDelayMs } from "./visualization/replay";

type RunState =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "done"; durationMs: number; steps: number }
  | { kind: "error"; error: RuntimeError; durationMs: number };

export default function App() {
  const [sampleId, setSampleId] = useState<SampleId>(defaultSample.id);
  const [code, setCode] = useState<string>(defaultSample.code);
  const [runState, setRunState] = useState<RunState>({ kind: "idle" });
  const [graphRun, setGraphRun] = useState<GraphRun | null>(null);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [playback, setPlayback] = useState<PlaybackState>({
    step: 0,
    isPlaying: false,
  });
  const abortRef = useRef<AbortController | null>(null);
  const editorRef = useRef<CodeEditorHandle>(null);
  const nextRunId = useRef(0);

  const isRunning = runState.kind === "running";
  const totalSteps = graphRun?.commands.length ?? 0;
  const visibleLogs = useMemo(
    () => visibleConsoleLogs(logs, playback.step),
    [logs, playback.step],
  );

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  useEffect(() => {
    if (!playback.isPlaying || !graphRun) {
      return;
    }

    if (playback.step >= totalSteps) {
      setPlayback((current) => ({ ...current, isPlaying: false }));
      return;
    }

    const timer = window.setTimeout(() => {
      setPlayback((current) =>
        current.isPlaying
          ? { ...current, step: stepForward(current.step, totalSteps) }
          : current,
      );
    }, stepDelayMs(totalSteps));

    return () => {
      window.clearTimeout(timer);
    };
  }, [graphRun, playback.isPlaying, playback.step, totalSteps]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        !graphRun ||
        totalSteps === 0 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        target.closest(
          ".cm-editor, input, textarea, select, button, [contenteditable='true']",
        )
      ) {
        return;
      }

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          setPlayback((current) => ({
            step: stepBack(current.step, totalSteps),
            isPlaying: false,
          }));
          return;
        case "ArrowRight":
          event.preventDefault();
          setPlayback((current) => ({
            step: stepForward(current.step, totalSteps),
            isPlaying: false,
          }));
          return;
        case " ":
          event.preventDefault();

          if (!event.repeat) {
            setPlayback((current) => {
              if (current.isPlaying) {
                return { ...current, isPlaying: false };
              }

              return isAtEnd(current.step, totalSteps)
                ? { step: 0, isPlaying: true }
                : { ...current, isPlaying: true };
            });
          }
          return;
        default:
          return;
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [graphRun, totalSteps]);

  const handlePlayPause = () => {
    if (!graphRun || totalSteps === 0) {
      return;
    }

    setPlayback((current) => {
      if (current.isPlaying) {
        return { ...current, isPlaying: false };
      }

      return isAtEnd(current.step, totalSteps)
        ? { step: 0, isPlaying: true }
        : { ...current, isPlaying: true };
    });
  };

  const handleStepBack = () => {
    setPlayback((current) => ({
      step: stepBack(current.step, totalSteps),
      isPlaying: false,
    }));
  };

  const handleStepForward = () => {
    setPlayback((current) => ({
      step: stepForward(current.step, totalSteps),
      isPlaying: false,
    }));
  };

  const handleSeek = (step: number) => {
    setPlayback(() => ({
      step: Math.min(Math.max(step, 0), totalSteps),
      isPlaying: false,
    }));
  };

  const handleInsertCode = (snippet: string) => {
    editorRef.current?.insertBlock(snippet);
  };

  const handleSampleChange = (id: string) => {
    const sample = findSample(id);

    if (!sample || sample.id === sampleId) {
      return;
    }

    abortRef.current?.abort();
    abortRef.current = null;
    setSampleId(sample.id);
    setCode(sample.code);
    setRunState({ kind: "idle" });
    setGraphRun(null);
    setLogs([]);
    setPlayback({ step: 0, isPlaying: false });
  };

  const handleRun = async () => {
    if (isRunning) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setRunState({ kind: "running" });
    setLogs([]);
    setPlayback((current) =>
      current.isPlaying ? { ...current, isPlaying: false } : current,
    );

    try {
      const result = await runInSandbox(code, {
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      setLogs(result.logs);

      if (result.error) {
        setPlayback((current) => ({ ...current, isPlaying: false }));
        setRunState({
          kind: "error",
          error: result.error,
          durationMs: result.durationMs,
        });
        return;
      }

      nextRunId.current += 1;
      setGraphRun({ id: nextRunId.current, commands: result.commands });
      setPlayback({
        step: 0,
        isPlaying: result.commands.length > 0,
      });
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
            ref={editorRef}
            value={code}
            sampleId={sampleId}
            samples={samples}
            onChange={setCode}
            onSampleChange={handleSampleChange}
            onRun={handleRun}
          >
            <ApiReference />
          </CodeEditorPanel>

          <ConsolePanel
            logs={visibleLogs}
            totalLogCount={logs.length}
            error={runState.kind === "error" ? runState.error : undefined}
            isRunning={isRunning}
            hasRun={runState.kind === "done" || runState.kind === "error"}
          />
        </div>

        <GraphViewPanel
          run={graphRun}
          playback={playback}
          onPlayPause={handlePlayPause}
          onStepBack={handleStepBack}
          onStepForward={handleStepForward}
          onSeek={handleSeek}
          onInsertCode={handleInsertCode}
        />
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
