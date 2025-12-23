function About() {
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>About PyFlow</h1>
          <p>Hybrid-ready browser execution built for zero-cost runs.</p>
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <h3>Mission</h3>
          <p className="card-meta">
            Provide a safe, fast, and zero-install Python workspace that can grow into a
            remote execution platform when needed.
          </p>
        </div>
        <div className="card">
          <h3>Phase-1</h3>
          <p className="card-meta">
            Browser-only execution with local storage, multi-file projects, uploads, and
            export.
          </p>
        </div>
        <div className="card">
          <h3>Future phases</h3>
          <p className="card-meta">
            Remote execution, AI generation, templates marketplace, and collaboration.
          </p>
        </div>
      </div>

      <div className="roadmap">
        <h3>Roadmap</h3>
        <div className="roadmap-grid">
          <div className="card">
            <h4>Phase-2</h4>
            <p className="card-meta">Templates, project sharing, and analytics.</p>
          </div>
          <div className="card">
            <h4>Phase-3</h4>
            <p className="card-meta">AI generation flow and prompt templates.</p>
          </div>
          <div className="card">
            <h4>Phase-4</h4>
            <p className="card-meta">Remote execution with sandbox workers.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default About;
