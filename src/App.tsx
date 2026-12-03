import { useState } from "react";
import { CodeEditorPanel } from "./components/CodeEditorPanel";
import { GraphViewPanel } from "./components/GraphViewPanel";
import { breadthFirstSearchSample } from "./samples/breadthFirstSearch";

export default function App() {
  const [code, setCode] = useState(breadthFirstSearchSample);

  // TASK-006 connects this handler to the sandbox runner.
  const handleRun = () => undefined;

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
        <button
          type="button"
          className="button button--primary"
          disabled
          title="The sandbox runner arrives in the next task"
        >
          Run
        </button>
      </header>

      <main className="workspace">
        <CodeEditorPanel value={code} onChange={setCode} onRun={handleRun} />
        <GraphViewPanel run={null} />
      </main>
    </div>
  );
}
