import type { GraphCommand } from "./graphModel";

export type LogLevel = "log" | "info" | "warn" | "error";

export interface ConsoleEntry {
  level: LogLevel;
  text: string;
  /** Command index this line happened after; keeps console and playback in sync. */
  step: number;
}

export interface RuntimeError {
  message: string;
  /** Approximate line in the user's snippet, when V8 exposes it. */
  line?: number;
}

export interface SandboxRequest {
  type: "run";
  code: string;
}

export interface SandboxResponse {
  type: "done";
  commands: GraphCommand[];
  logs: ConsoleEntry[];
  error?: RuntimeError;
}
