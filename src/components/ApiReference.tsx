/**
 * Collapsed cheat sheet for the `graph` API. Kept beside the editor so the
 * first run does not require reading the README (ADR-0005).
 */
export function ApiReference() {
  return (
    <details className="api-reference">
      <summary>
        <span className="api-reference__label">graph API</span>
        <span className="api-reference__hint">expand</span>
      </summary>
      <div className="api-reference__body">
        <ul className="api-reference__list">
          <li>
            <code>addNode(id, {'{ label }'})</code>
            <span>create a node</span>
          </li>
          <li>
            <code>addEdge(from, to, {'{ label, directed, weight }'})</code>
            <span>connect two nodes</span>
          </li>
          <li>
            <code>setNodeState(id, state)</code>
            <span>recolor a node</span>
          </li>
          <li>
            <code>setEdgeState(from, to, state)</code>
            <span>recolor an edge</span>
          </li>
          <li>
            <code>removeNode(id) · removeEdge(from, to) · clear()</code>
            <span>trim the graph</span>
          </li>
        </ul>
        <p className="api-reference__note">
          <code>{'{ directed: true }'}</code> draws an arrow;{" "}
          <code>weight</code> labels the edge. States: <code>default</code>,{" "}
          <code>queued</code>, <code>active</code>, <code>visited</code>. Use{" "}
          <code>console.log(...)</code> for output.
        </p>
      </div>
    </details>
  );
}
