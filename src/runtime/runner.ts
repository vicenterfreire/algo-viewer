import type { GraphCommand } from "./graphModel";
import type {
  ConsoleEntry,
  RuntimeError,
  SandboxRequest,
  SandboxResponse,
} from "./protocol";

const DEFAULT_TIMEOUT_MS = 3000;

export interface SandboxOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface SandboxResult {
  commands: GraphCommand[];
  logs: ConsoleEntry[];
  error?: RuntimeError;
  durationMs: number;
}

/**
 * Main-thread client for the sandbox worker. One worker per run, hard timeout,
 * and optional cancellation. ADR-0003.
 */
export function runInSandbox(
  code: string,
  options: SandboxOptions = {},
): Promise<SandboxResult> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const signal = options.signal;

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }

    const startedAt = performance.now();
    const worker = new Worker(new URL("./sandboxWorker.ts", import.meta.url), {
      type: "module",
    });
    let timer = 0;
    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timer);
      worker.terminate();
      signal?.removeEventListener("abort", handleAbort);
    };

    const settle = (result: Omit<SandboxResult, "durationMs">) => {
      if (settled) {
        return;
      }

      settled = true;
      cleanup();
      resolve({
        ...result,
        durationMs: Math.round(performance.now() - startedAt),
      });
    };

    const handleAbort = () => {
      if (settled) {
        return;
      }

      settled = true;
      cleanup();
      reject(abortError());
    };

    timer = window.setTimeout(() => {
      settle({
        commands: [],
        logs: [],
        error: {
          message: `Stopped after ${timeoutMs / 1000}s. The snippet may contain a loop that never ends.`,
        },
      });
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<SandboxResponse>) => {
      const data = event.data;

      if (data?.type !== "done") {
        return;
      }

      settle({
        commands: data.commands,
        logs: data.logs,
        ...(data.error ? { error: data.error } : {}),
      });
    };

    worker.onerror = (event) => {
      event.preventDefault();
      settle({
        commands: [],
        logs: [],
        error: {
          message:
            event.message ||
            "The sandbox stopped unexpectedly. Check the snippet and try again.",
        },
      });
    };

    signal?.addEventListener("abort", handleAbort, { once: true });

    const request: SandboxRequest = { type: "run", code };
    worker.postMessage(request);
  });
}

function abortError(): DOMException {
  return new DOMException("Run cancelled.", "AbortError");
}
