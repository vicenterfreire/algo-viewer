export default function App() {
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
        <button type="button" className="button button--primary" disabled>
          Run
        </button>
      </header>

      <main className="workspace">
        <section className="panel panel--editor" aria-label="Code editor">
          <div className="panel__header">
            <span className="panel__title">algorithm.js</span>
          </div>
          <div className="panel__placeholder">
            <p>The code editor lands in TASK-003.</p>
          </div>
        </section>

        <section className="panel panel--graph" aria-label="Graph view">
          <div className="panel__header">
            <span className="panel__title">graph</span>
          </div>
          <div className="panel__placeholder">
            <p>The graph canvas lands in TASK-005.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
