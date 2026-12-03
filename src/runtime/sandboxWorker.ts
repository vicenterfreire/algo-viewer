/// <reference lib="webworker" />
import { executeSnippet } from "./executeSnippet";
import type { SandboxRequest, SandboxResponse } from "./protocol";

const workerScope = self as unknown as DedicatedWorkerGlobalScope;

workerScope.onmessage = (event: MessageEvent<SandboxRequest>) => {
  if (event.data?.type !== "run") {
    return;
  }

  const { commands, logs, error } = executeSnippet(event.data.code);
  const response: SandboxResponse = {
    type: "done",
    commands,
    logs,
    ...(error ? { error } : {}),
  };

  workerScope.postMessage(response);
};
