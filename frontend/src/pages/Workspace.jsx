import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import JSZip from "jszip";
import {
  ExecutionMode,
  ExecutionService,
} from "../services/execution/executionService";
import {
  createProject,
  getProject,
  listProjects,
  saveProject,
} from "../services/storage";
import { getSettings } from "../services/settings";

const MAX_UPLOAD_MB = 5;
const ALLOWED_UPLOADS = ["csv", "json", "txt", "xlsx"];

function Workspace() {
  const executionServiceRef = useRef(new ExecutionService());
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { projectId } = useParams();

  const [projects, setProjects] = useState([]);
  const [project, setProject] = useState(null);
  const [activeFilePath, setActiveFilePath] = useState("");
  const [openFiles, setOpenFiles] = useState([]);
  const [runMode, setRunMode] = useState(ExecutionMode.AUTO);
  const [settings, setSettings] = useState(getSettings());
  const [runStatus, setRunStatus] = useState("idle");
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [warnings, setWarnings] = useState([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const loaded = getSettings();
    setSettings(loaded);
    const allowed = Object.values(ExecutionMode);
    setRunMode(
      allowed.includes(loaded.defaultRunMode) ? loaded.defaultRunMode : ExecutionMode.AUTO,
    );
  }, []);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      let existing = await listProjects();
      if (!existing.length) {
        const defaultProject = await getProject("default");
        existing = [defaultProject];
      }
      if (cancelled) {
        return;
      }
      setProjects(existing);

      const desiredId = projectId || existing[0]?.id || "default";
      let selected = await getProject(desiredId);
      if (!selected) {
        selected = existing[0] || (await getProject("default"));
        setNotice("Project not found. Loading the first available project.");
      }
      if (!cancelled) {
        setProject(selected);
      }
    };
    init();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  useEffect(() => {
    if (!project) {
      return;
    }
    const entry = project.entryFile || "main.py";
    setActiveFilePath(entry);
    setOpenFiles([entry]);
  }, [project?.id]);

  useEffect(() => {
    if (!project) {
      return;
    }
    setProjects((prev) =>
      prev.map((item) => (item.id === project.id ? project : item)),
    );
    const delay = settings.autoSaveDelayMs || 400;
    const timeout = setTimeout(() => {
      saveProject(project);
    }, delay);
    return () => clearTimeout(timeout);
  }, [project, settings.autoSaveDelayMs]);

  useEffect(() => {
    if (runMode === ExecutionMode.REMOTE) {
      setNotice("Remote execution is not available in Phase-1.");
    }
  }, [runMode]);

  const activeFile = useMemo(() => {
    if (!project) {
      return null;
    }
    return project.files.find((file) => file.path === activeFilePath) || null;
  }, [project, activeFilePath]);

  const pythonFiles = useMemo(() => {
    if (!project) {
      return [];
    }
    return project.files.filter(
      (file) => file.type === "file" && file.path.endsWith(".py"),
    );
  }, [project]);

  const tree = useMemo(() => buildTree(project?.files || []), [project]);

  const handleProjectSwitch = (event) => {
    const nextId = event.target.value;
    const nextProject = projects.find((item) => item.id === nextId);
    if (nextProject) {
      setProject(nextProject);
    }
    navigate(`/workspace/${nextId}`);
    setNotice("");
  };

  const handleProjectCreate = async () => {
    const name = window.prompt("Project name:");
    if (!name) {
      return;
    }
    const newProject = await createProject(name);
    setProjects((prev) => [...prev, newProject]);
    setProject(newProject);
    navigate(`/workspace/${newProject.id}`);
  };

  const updateProject = (updater) => {
    setProject((prev) => {
      if (!prev) {
        return prev;
      }
      return typeof updater === "function" ? updater(prev) : { ...prev, ...updater };
    });
  };

  const openFile = (path) => {
    setActiveFilePath(path);
    setOpenFiles((prev) => (prev.includes(path) ? prev : [...prev, path]));
  };

  const updateFileContent = (value) => {
    updateProject((prev) => ({
      ...prev,
      files: prev.files.map((file) =>
        file.path === activeFilePath ? { ...file, content: value } : file,
      ),
    }));
  };

  const handleNewFile = () => {
    if (!project) {
      return;
    }
    const path = window.prompt("New file path (e.g., src/utils.py):");
    if (!path || !isValidPath(path)) {
      setNotice("Invalid file path.");
      return;
    }
    if (project.files.some((file) => file.path === path)) {
      setNotice("File already exists.");
      return;
    }
    updateProject((prev) => ({
      ...prev,
      files: [
        ...prev.files,
        {
          id: path,
          path,
          type: "file",
          encoding: "utf-8",
          content: "",
        },
      ],
    }));
    openFile(path);
  };

  const handleNewFolder = () => {
    if (!project) {
      return;
    }
    const path = window.prompt("New folder path (e.g., src/helpers):");
    if (!path || !isValidPath(path)) {
      setNotice("Invalid folder path.");
      return;
    }
    if (project.files.some((file) => file.path === path)) {
      setNotice("Folder already exists.");
      return;
    }
    updateProject((prev) => ({
      ...prev,
      files: [...prev.files, { id: path, path, type: "folder" }],
    }));
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async (event) => {
    if (!project) {
      return;
    }
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) {
      return;
    }

    const updates = [];
    for (const file of files) {
      const extension = file.name.split(".").pop().toLowerCase();
      if (!ALLOWED_UPLOADS.includes(extension)) {
        setNotice(`Unsupported upload type: ${file.name}`);
        continue;
      }
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        setNotice(`File too large: ${file.name}`);
        continue;
      }

      const targetPath = `data/${file.name}`;
      const isBinary = extension === "xlsx";
      const content = isBinary ? await file.arrayBuffer() : await file.text();
      updates.push({
        id: targetPath,
        path: targetPath,
        type: "file",
        encoding: isBinary ? "binary" : "utf-8",
        content,
      });
    }

    if (updates.length) {
      updateProject((prev) => {
        const remaining = prev.files.filter(
          (item) => !updates.some((file) => file.path === item.path),
        );
        const hasDataFolder = remaining.some(
          (item) => item.type === "folder" && item.path === "data",
        );
        return {
          ...prev,
          files: [
            ...remaining,
            ...(hasDataFolder ? [] : [{ id: "data", path: "data", type: "folder" }]),
            ...updates,
          ],
        };
      });
      setNotice("Uploads added to data/");
    }
  };

  const handleExport = async () => {
    if (!project) {
      return;
    }
    const zip = new JSZip();
    for (const file of project.files) {
      if (file.type !== "file") {
        continue;
      }
      if (file.encoding === "binary") {
        zip.file(file.path, file.content);
      } else {
        zip.file(file.path, file.content || "");
      }
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${project.name || "project"}.zip`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleRun = async () => {
    if (!project) {
      return;
    }
    if (!project.entryFile) {
      setNotice("Select an entry file.");
      return;
    }
    if (!project.files.some((file) => file.path === project.entryFile)) {
      setNotice("Entry file not found. Choose a valid Python file.");
      return;
    }
    setRunStatus("running");
    setStdout("");
    setStderr("");
    setWarnings([]);
    setNotice("");

    const result = await executionServiceRef.current.run({
      project,
      entryFile: project.entryFile,
      mode: runMode,
      timeoutMs: settings.runTimeoutMs,
    });

    setRunStatus(result.status || "idle");
    setStdout(result.stdout || "");
    setStderr(result.stderr || "");
    setWarnings(result.warnings || []);
  };

  const handleEntryFileChange = (event) => {
    updateProject({ entryFile: event.target.value });
  };

  const editorLanguage = activeFile?.path.endsWith(".py")
    ? "python"
    : activeFile?.path.endsWith(".json")
      ? "json"
      : "plaintext";

  const canEdit = activeFile?.encoding !== "binary";

  if (!project) {
    return <div className="loading">Loading workspace...</div>;
  }

  return (
    <div className="workspace-view">
      <header className="topbar">
        <div className="brand">
          <span className="brand-title">PyFlow Executor</span>
          <span className="brand-subtitle">Browser-only Python runtime</span>
        </div>
        <div className="topbar-controls">
          <select
            className="select"
            value={project?.id || ""}
            onChange={handleProjectSwitch}
          >
            {projects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <button className="button ghost" onClick={handleProjectCreate}>
            New Project
          </button>
          <select
            className="select"
            value={project?.entryFile || ""}
            onChange={handleEntryFileChange}
          >
            {pythonFiles.map((file) => (
              <option key={file.path} value={file.path}>
                Entry: {file.path}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={runMode}
            onChange={(event) => setRunMode(event.target.value)}
          >
            <option value={ExecutionMode.AUTO}>Auto (Browser)</option>
            <option value={ExecutionMode.BROWSER}>Browser</option>
            <option value={ExecutionMode.REMOTE}>Remote (future)</option>
          </select>
          <button
            className="button primary"
            onClick={handleRun}
            disabled={runStatus === "running"}
          >
            Run
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <div className="sidebar-header">
            <h2>Workspace</h2>
            <div className="sidebar-actions">
              <button className="button ghost" onClick={handleNewFile}>
                + File
              </button>
              <button className="button ghost" onClick={handleNewFolder}>
                + Folder
              </button>
              <button className="button ghost" onClick={handleUploadClick}>
                Upload
              </button>
              <button className="button ghost" onClick={handleExport}>
                Export
              </button>
            </div>
          </div>
          <div className="file-tree">
            {tree.map((node) => (
              <TreeNode key={node.path} node={node} onSelect={openFile} />
            ))}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".csv,.json,.txt,.xlsx"
            onChange={handleUpload}
            hidden
          />
        </aside>

        <main className="editor-area">
          <div className="tabs">
            {openFiles.map((path) => (
              <button
                key={path}
                className={path === activeFilePath ? "tab active" : "tab"}
                onClick={() => openFile(path)}
              >
                {path}
              </button>
            ))}
          </div>
          <div className="editor">
            {activeFile ? (
              canEdit ? (
                <Editor
                  height="100%"
                  language={editorLanguage}
                  value={activeFile.content || ""}
                  onChange={(value) => updateFileContent(value || "")}
                  theme="vs-dark"
                  options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    wordWrap: "on",
                  }}
                />
              ) : (
                <div className="binary-preview">
                  <h3>Binary file</h3>
                  <p>This file cannot be edited in the browser.</p>
                </div>
              )
            ) : (
              <div className="empty-state">Select or create a file to begin.</div>
            )}
          </div>
        </main>

        <aside className="console">
          <div className="console-header">
            <h2>Console</h2>
            <span className={`status ${runStatus}`}>{runStatus}</span>
          </div>
          {notice && <div className="notice">{notice}</div>}
          {warnings.length > 0 && (
            <div className="warnings">
              {warnings.map((warning) => (
                <p key={warning}>{warning}</p>
              ))}
            </div>
          )}
          <div className="console-block">
            <h3>stdout</h3>
            <pre>{stdout || "No output yet."}</pre>
          </div>
          <div className="console-block">
            <h3>stderr</h3>
            <pre>{stderr || "No errors."}</pre>
          </div>
          <div className="console-hint">
            Browser mode uses Pyodide. Remote execution is disabled in Phase-1.
          </div>
        </aside>
      </div>
    </div>
  );
}

function TreeNode({ node, onSelect }) {
  return (
    <div className="tree-node">
      <button
        className={`tree-item ${node.type}`}
        onClick={() => node.type === "file" && onSelect(node.path)}
      >
        {node.type === "folder" ? "📁" : "📄"} {node.name}
      </button>
      {node.children?.length ? (
        <div className="tree-children">
          {node.children.map((child) => (
            <TreeNode key={child.path} node={child} onSelect={onSelect} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function buildTree(files) {
  const root = { name: "", path: "", type: "folder", children: [] };
  const byPath = new Map();
  byPath.set("", root);

  const sorted = [...files].sort((a, b) => a.path.localeCompare(b.path));
  for (const file of sorted) {
    const parts = file.path.split("/");
    let currentPath = "";
    let parent = root;
    for (let index = 0; index < parts.length; index += 1) {
      const part = parts[index];
      const nextPath = currentPath ? `${currentPath}/${part}` : part;
      const isLeaf = index === parts.length - 1;
      if (!byPath.has(nextPath)) {
        const node = {
          name: part,
          path: nextPath,
          type: isLeaf ? file.type : "folder",
          children: [],
        };
        byPath.set(nextPath, node);
        parent.children.push(node);
      }
      parent = byPath.get(nextPath);
      currentPath = nextPath;
    }
  }

  const sortNodes = (nodes) => {
    nodes.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "folder" ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
    nodes.forEach((node) => {
      if (node.children?.length) {
        sortNodes(node.children);
      }
    });
  };

  sortNodes(root.children);
  return root.children;
}

function isValidPath(path) {
  return path && !path.startsWith("/") && !path.includes("..");
}

export default Workspace;
