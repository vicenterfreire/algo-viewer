import { createGraphRecorder, type GraphApi } from "./graphRecorder";
import type { GraphCommand } from "./graphModel";
import type { ConsoleEntry, LogLevel, RuntimeError } from "./protocol";

export interface SandboxConsole {
  log(...args: unknown[]): void;
  info(...args: unknown[]): void;
  warn(...args: unknown[]): void;
  error(...args: unknown[]): void;
  debug(...args: unknown[]): void;
}

export interface SnippetResult {
  commands: GraphCommand[];
  logs: ConsoleEntry[];
  error?: RuntimeError;
}

/**
 * Executes one snippet with the graph API and a capturing console. Kept free
 * of worker globals so it can be unit-tested in Node. ADR-0003.
 */
export function executeSnippet(code: string): SnippetResult {
  const recorder = createGraphRecorder();
  const logs: ConsoleEntry[] = [];
  const sandboxConsole = createSandboxConsole(
    logs,
    () => recorder.commands.length,
  );

  try {
    const run = new Function("graph", "console", code) as (
      graph: GraphApi,
      sandboxConsole: SandboxConsole,
    ) => unknown;

    const returned = run(recorder.api, sandboxConsole);

    if (isThenable(returned)) {
      return {
        commands: [...recorder.commands],
        logs,
        error: {
          message:
            "Async snippets are not supported yet. Remove await or Promise usage and run again.",
        },
      };
    }

    return { commands: [...recorder.commands], logs };
  } catch (error) {
    return {
      commands: [...recorder.commands],
      logs,
      error: toRuntimeError(error),
    };
  }
}

function createSandboxConsole(
  logs: ConsoleEntry[],
  currentStep: () => number,
): SandboxConsole {
  const write =
    (level: LogLevel) =>
    (...args: unknown[]) => {
      logs.push({
        level,
        text: args.map(formatLogValue).join(" "),
        step: currentStep(),
      });
    };

  return {
    log: write("log"),
    info: write("info"),
    warn: write("warn"),
    error: write("error"),
    debug: write("log"),
  };
}

export function formatLogValue(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (value === null) {
    return "null";
  }

  if (value === undefined) {
    return "undefined";
  }

  if (
    typeof value === "number" ||
    typeof value === "boolean" ||
    typeof value === "bigint"
  ) {
    return String(value);
  }

  if (typeof value === "function") {
    return `[Function ${value.name || "anonymous"}]`;
  }

  if (value instanceof Error) {
    return `${value.name}: ${value.message}`;
  }

  const json = stringifyWithCycles(value);

  return json ?? String(value);
}

function stringifyWithCycles(value: unknown): string | undefined {
  const seen = new WeakSet<object>();

  return JSON.stringify(value, (_key, nested: unknown) => {
    if (typeof nested === "object" && nested !== null) {
      if (seen.has(nested)) {
        return "[Circular]";
      }

      seen.add(nested);
    }

    return nested;
  });
}

function toRuntimeError(error: unknown): RuntimeError {
  if (error instanceof Error) {
    const line = extractLine(error.stack);

    return {
      message: error.message || "The snippet failed.",
      ...(line === undefined ? {} : { line }),
    };
  }

  return { message: String(error) };
}

/**
 * V8 reports the generated function as `<anonymous>:line:column`, with the
 * user's first line at offset 3 (two wrapper lines). The result is labeled as
 * approximate in the UI because engines differ.
 */
function extractLine(stack: string | undefined): number | undefined {
  if (!stack) {
    return undefined;
  }

  const match = /<anonymous>:(\d+):(\d+)/.exec(stack);

  if (!match) {
    return undefined;
  }

  const line = Number(match[1]) - 2;

  return Number.isFinite(line) && line > 0 ? line : undefined;
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { then?: unknown }).then === "function"
  );
}
