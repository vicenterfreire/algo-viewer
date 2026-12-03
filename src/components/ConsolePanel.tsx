import { useEffect, useRef } from "react";
import type {
  ConsoleEntry,
  LogLevel,
  RuntimeError,
} from "../runtime/protocol";

interface ConsolePanelProps {
  logs: ConsoleEntry[];
  error?: RuntimeError;
  isRunning: boolean;
  hasRun: boolean;
  totalLogCount: number;
}

const LEVEL_MARKERS: Record<LogLevel, string> = {
  log: "›",
  info: "i",
  warn: "!",
  error: "×",
};

/**
 * Console output for the last run, filtered by playback cursor, plus a friendly
 * error banner. ADR-0005, ADR-0008.
 */
export function ConsolePanel({
  logs,
  error,
  isRunning,
  hasRun,
  totalLogCount,
}: ConsolePanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scrollRef.current;

    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [logs, error]);

  const lineCountLabel =
    totalLogCount === logs.length
      ? `${logs.length} ${logs.length === 1 ? "line" : "lines"}`
      : `${logs.length} / ${totalLogCount} lines`;

  return (
    <section className="panel console-panel" aria-label="Console output">
      <div className="panel__header console-panel__header">
        <span className="panel__tab panel__tab--muted">console</span>
        <span className="console-panel__count">
          {totalLogCount === 0 ? "quiet" : lineCountLabel}
        </span>
      </div>

      <div className="console" ref={scrollRef} aria-label="Console log">
        {error ? (
          <div className="console__error" role="alert">
            <p className="console__error-title">
              {error.line === undefined ? "" : `Line ~${error.line}: `}
              {error.message}
            </p>
            <p className="console__error-hint">
              Adjust the snippet and run again.
            </p>
          </div>
        ) : null}

        {logs.map((entry, index) => (
          <div
            className={`console__line console__line--${entry.level}`}
            key={`${entry.step}-${index}`}
          >
            <span className="console__marker" aria-hidden="true">
              {LEVEL_MARKERS[entry.level]}
            </span>
            <span className="console__text">{entry.text}</span>
          </div>
        ))}

        {logs.length === 0 && !error ? (
          <p className="console__empty">
            {isRunning
              ? "Running the snippet…"
              : hasRun
                ? totalLogCount > 0
                  ? "No console output at this step."
                  : "No console output from this run."
                : "console.log output shows up here."}
          </p>
        ) : null}
      </div>
    </section>
  );
}
