function Help() {
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Help and Support</h1>
          <p>Quick answers and troubleshooting tips.</p>
        </div>
      </div>
      <div className="card-grid">
        <div className="card">
          <h3>Execution failed</h3>
          <p className="card-meta">
            Check the stderr panel for errors. Unsupported libraries are blocked in
            browser mode.
          </p>
        </div>
        <div className="card">
          <h3>Timeouts</h3>
          <p className="card-meta">
            Large loops can exceed the timeout. Try reducing the input size or optimize
            your code.
          </p>
        </div>
        <div className="card">
          <h3>Uploads not found</h3>
          <p className="card-meta">
            Uploaded files live in the data folder. Use paths like data/input.csv.
          </p>
        </div>
        <div className="card">
          <h3>Need a feature?</h3>
          <p className="card-meta">
            The product is hybrid-ready. Remote execution and AI generation are planned
            for later phases.
          </p>
        </div>
      </div>

      <div className="help-strip">
        <h3>Common fixes</h3>
        <ul>
          <li>Use Auto or Browser mode for Phase-1 runs.</li>
          <li>Keep project size under the browser limit.</li>
          <li>Avoid subprocess, socket, and network libraries.</li>
        </ul>
      </div>
    </div>
  );
}

export default Help;
