import { NavLink } from "react-router-dom";

const LINKS = [
  {
    title: "Workspace",
    description: "Write, run, and debug Python in the browser.",
    to: "/workspace",
  },
  {
    title: "Projects",
    description: "Manage, rename, duplicate, or delete saved projects.",
    to: "/projects",
  },
  {
    title: "Templates",
    description: "Start fast with ready-made Python examples.",
    to: "/templates",
  },
  {
    title: "Docs",
    description: "Execution rules, file system notes, and limits.",
    to: "/docs",
  },
  {
    title: "Settings",
    description: "Configure defaults for execution and autosave.",
    to: "/settings",
  },
  {
    title: "Help",
    description: "Troubleshooting tips and common fixes.",
    to: "/help",
  },
  {
    title: "About",
    description: "Learn the roadmap and mission of PyFlow.",
    to: "/about",
  },
];

function Dashboard() {
  return (
    <div className="page dashboard">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Jump to any area of the app from here.</p>
        </div>
        <NavLink className="button primary" to="/workspace">
          Open Workspace
        </NavLink>
      </div>

      <div className="dashboard-banner">
        <div>
          <h2>Browser-only execution</h2>
          <p>
            Python runs locally with Pyodide. Use Auto mode for the safest default.
          </p>
        </div>
        <NavLink className="button ghost" to="/docs">
          Read the Docs
        </NavLink>
      </div>

      <div className="card-grid">
        {LINKS.map((link) => (
          <div key={link.title} className="card">
            <div>
              <h3>{link.title}</h3>
              <p className="card-meta">{link.description}</p>
            </div>
            <div className="card-actions">
              <NavLink className="button ghost" to={link.to}>
                Open {link.title}
              </NavLink>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
