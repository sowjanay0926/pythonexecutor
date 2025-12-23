import { NavLink } from "react-router-dom";

function Home() {
  return (
    <div className="page home">
      <section className="hero">
        <div>
          <h1 className="hero-title">
            Run Python in your browser, no installs, no server costs.
          </h1>
          <p className="hero-subtitle">
            PyFlow gives you a clean workspace to generate, edit, and execute Python
            scripts entirely in the browser using Pyodide. Save projects locally, upload
            datasets, and export everything when you are done.
          </p>
          <div className="hero-actions">
            <NavLink className="button primary" to="/workspace">
              Open Workspace
            </NavLink>
            <NavLink className="button ghost" to="/docs">
              Read the Docs
            </NavLink>
          </div>
        </div>
        <div className="hero-card">
          <h3>Phase-1 Execution Rules</h3>
          <ul>
            <li>Python runs only in the browser (zero server compute).</li>
            <li>Multi-file projects with folders and uploads.</li>
            <li>Auto mode defaults to browser execution.</li>
          </ul>
        </div>
      </section>

      <section className="feature-grid">
        <div className="feature-card">
          <h4>Hybrid-ready architecture</h4>
          <p>
            A clean ExecutionService layer keeps a browser executor now and a remote
            executor later without rewrites.
          </p>
        </div>
        <div className="feature-card">
          <h4>Project workspace</h4>
          <p>
            Use folders, packages, and data files. Everything is persisted locally with
            IndexedDB.
          </p>
        </div>
        <div className="feature-card">
          <h4>Safe runtime</h4>
          <p>
            Preflight checks, strict limits, and blocked system calls make execution
            predictable.
          </p>
        </div>
        <div className="feature-card">
          <h4>Export anytime</h4>
          <p>
            Download your project as a zip with source files and data included.
          </p>
        </div>
      </section>

      <section className="flow-strip">
        <div className="flow-step">
          <strong>1. Create</strong>
          <p>Open a new project or edit an existing workspace.</p>
        </div>
        <div className="flow-step">
          <strong>2. Load data</strong>
          <p>Upload csv, json, txt, or xlsx files into the data folder.</p>
        </div>
        <div className="flow-step">
          <strong>3. Run</strong>
          <p>Execute and capture stdout/stderr without leaving the browser.</p>
        </div>
      </section>

      <section className="cta-band">
        <h3>Start building right away</h3>
        <p>
          Everything runs locally in your browser. No Python install required. Keep
          experimenting and export your work when you are ready.
        </p>
        <NavLink className="button primary" to="/workspace">
          Launch Workspace
        </NavLink>
      </section>
    </div>
  );
}

export default Home;
