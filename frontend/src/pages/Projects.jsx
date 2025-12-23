import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createProject,
  deleteProject,
  duplicateProject,
  getProject,
  listProjects,
  saveProject,
} from "../services/storage";

function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [notice, setNotice] = useState("");

  const loadProjects = async () => {
    let items = await listProjects();
    if (!items.length) {
      const defaultProject = await getProject("default");
      items = [defaultProject];
    }
    setProjects(items);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }, [projects]);

  const handleCreate = async () => {
    const name = window.prompt("Project name:");
    if (!name) {
      return;
    }
    const project = await createProject(name);
    await loadProjects();
    navigate(`/workspace/${project.id}`);
  };

  const handleOpen = (project) => {
    navigate(`/workspace/${project.id}`);
  };

  const handleRename = async (project) => {
    const name = window.prompt("Rename project:", project.name);
    if (!name) {
      return;
    }
    await saveProject({ ...project, name });
    await loadProjects();
  };

  const handleDuplicate = async (project) => {
    const name = window.prompt("Duplicate project as:", `${project.name} Copy`);
    const copy = await duplicateProject(project, name || undefined);
    await loadProjects();
    setNotice(`Created copy: ${copy.name}`);
  };

  const handleDelete = async (project) => {
    if (project.id === "default") {
      setNotice("Default project cannot be deleted.");
      return;
    }
    const confirmed = window.confirm(`Delete project "${project.name}"?`);
    if (!confirmed) {
      return;
    }
    await deleteProject(project.id);
    await loadProjects();
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p>Manage your local projects stored in the browser.</p>
        </div>
        <button className="button primary" onClick={handleCreate}>
          New Project
        </button>
      </div>
      {notice && <div className="notice">{notice}</div>}
      <div className="card-grid">
        {sortedProjects.map((project) => (
          <div key={project.id} className="card">
            <div className="card-title-row">
              <h3>{project.name}</h3>
              {project.id === "default" && <span className="tag">Default</span>}
            </div>
            <p className="card-meta">
              Entry: {project.entryFile || "main.py"} | Updated:{" "}
              {project.updatedAt
                ? new Date(project.updatedAt).toLocaleString()
                : "Unknown"}
            </p>
            <div className="card-actions">
              <button className="button primary" onClick={() => handleOpen(project)}>
                Open
              </button>
              <button className="button ghost" onClick={() => handleRename(project)}>
                Rename
              </button>
              <button className="button ghost" onClick={() => handleDuplicate(project)}>
                Duplicate
              </button>
              <button className="button ghost" onClick={() => handleDelete(project)}>
                Delete
              </button>
            </div>
          </div>
        ))}
        {sortedProjects.length === 0 && (
          <div className="card empty">
            <h3>No projects yet</h3>
            <p>Create a new project to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Projects;
