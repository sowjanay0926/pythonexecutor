import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProjectFromTemplate } from "../services/storage";
import { TEMPLATES } from "../services/templates";

function Templates() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");

  const handleUseTemplate = async (template) => {
    const name = window.prompt("Project name:", template.name);
    if (!name) {
      return;
    }
    const project = await createProjectFromTemplate(template, name);
    setNotice(`Template loaded: ${project.name}`);
    navigate(`/workspace/${project.id}`);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Templates</h1>
          <p>Start with a ready-made project and customize it.</p>
        </div>
      </div>
      {notice && <div className="notice">{notice}</div>}
      <div className="card-grid">
        {TEMPLATES.map((template) => (
          <div key={template.id} className="card">
            <div className="card-title-row">
              <h3>{template.name}</h3>
              <div className="tag-row">
                {template.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <p className="card-meta">{template.description}</p>
            <p className="card-meta">Files: {template.files.length}</p>
            <div className="card-actions">
              <button
                className="button primary"
                onClick={() => handleUseTemplate(template)}
              >
                Use Template
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Templates;
