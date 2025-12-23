import { NavLink, Route, Routes } from "react-router-dom";
import "./App.css";
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import Docs from "./pages/Docs";
import Help from "./pages/Help";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Projects from "./pages/Projects";
import Settings from "./pages/Settings";
import Templates from "./pages/Templates";
import Workspace from "./pages/Workspace";

function App() {
  return (
    <div className="shell">
      <header className="global-header">
        <div className="global-brand">
          <span className="brand-mark">PyFlow</span>
          <span className="brand-tag">Hybrid-ready Python executor</span>
        </div>
        <nav className="global-nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
            Home
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/workspace"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Workspace
          </NavLink>
          <NavLink
            to="/projects"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Projects
          </NavLink>
          <NavLink
            to="/templates"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Templates
          </NavLink>
          <NavLink to="/docs" className={({ isActive }) => (isActive ? "active" : "")}>
            Docs
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Settings
          </NavLink>
          <NavLink to="/help" className={({ isActive }) => (isActive ? "active" : "")}>
            Help
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => (isActive ? "active" : "")}>
            About
          </NavLink>
        </nav>
        <div className="global-cta">
          <NavLink className="button primary" to="/workspace">
            Launch Workspace
          </NavLink>
        </div>
      </header>
      <main className="shell-body">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/workspace" element={<Workspace />} />
          <Route path="/workspace/:projectId" element={<Workspace />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/help" element={<Help />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="global-footer">
        <span>Browser-only execution - Phase-1</span>
        <span>Pyodide runtime</span>
      </footer>
    </div>
  );
}

export default App;
