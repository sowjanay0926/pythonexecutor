function Docs() {
  return (
    <div className="page docs">
      <div>
        <h1>Documentation</h1>
        <p>
          PyFlow is a browser-only Python execution environment. It uses Pyodide to run
          code locally and keeps projects in your browser storage.
        </p>
      </div>

      <div className="docs-grid">
        <div className="docs-card">
          <h2>Execution Modes</h2>
          <p>
            Phase-1 supports Browser and Auto. Auto always resolves to browser execution.
            Remote is reserved for future deployment.
          </p>
        </div>
        <div className="docs-card">
          <h2>Supported Libraries</h2>
          <p>
            Standard Python modules plus optional Pyodide packages such as numpy. Pandas
            is supported but may be slow for large data.
          </p>
        </div>
        <div className="docs-card">
          <h2>File System</h2>
          <p>
            Files live under /workspace in the runtime. Use relative paths like{" "}
            <code>data/input.csv</code>.
          </p>
        </div>
        <div className="docs-card">
          <h2>Uploads</h2>
          <p>
            Upload csv, json, txt, or xlsx files. Files are stored in the data folder and
            can be referenced immediately.
          </p>
        </div>
        <div className="docs-card">
          <h2>Projects and Templates</h2>
          <p>
            Manage projects in the Projects page or start quickly from ready-made
            templates.
          </p>
        </div>
        <div className="docs-card">
          <h2>Limits</h2>
          <p>
            Browser mode enforces timeouts and size limits. If a library is unsupported,
            the preflight check will block the run.
          </p>
        </div>
        <div className="docs-card">
          <h2>Security</h2>
          <p>
            System calls, subprocesses, and networking are blocked. Execution stays in
            the browser sandbox.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Docs;
