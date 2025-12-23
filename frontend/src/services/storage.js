import { openDB } from "idb";

const DB_NAME = "pyexec";
const STORE_NAME = "projects";

const DEFAULT_PROJECT = {
  id: "default",
  name: "Untitled Project",
  entryFile: "main.py",
  files: [
    {
      id: "main.py",
      path: "main.py",
      type: "file",
      encoding: "utf-8",
      content:
        "print('Hello from Pyodide!')\n"
        + "print('Try editing main.py or adding files in src/')\n",
    },
    {
      id: "src",
      path: "src",
      type: "folder",
    },
    {
      id: "data",
      path: "data",
      type: "folder",
    },
    {
      id: "requirements.txt",
      path: "requirements.txt",
      type: "file",
      encoding: "utf-8",
      content: "# requirements.txt (ignored in browser mode)\n",
    },
  ],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    },
  });
}

export async function listProjects() {
  const db = await getDb();
  return db.getAll(STORE_NAME);
}

export async function getProject(id) {
  const db = await getDb();
  const project = await db.get(STORE_NAME, id);
  if (!project && id === DEFAULT_PROJECT.id) {
    const fresh = cloneProject(DEFAULT_PROJECT);
    await db.put(STORE_NAME, fresh);
    return fresh;
  }
  return project;
}

export async function saveProject(project) {
  const db = await getDb();
  const payload = {
    ...project,
    updatedAt: Date.now(),
  };
  await db.put(STORE_NAME, payload);
  return payload;
}

export async function createProject(name) {
  const project = {
    ...cloneProject(DEFAULT_PROJECT),
    id: crypto.randomUUID(),
    name: name || "New Project",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  const db = await getDb();
  await db.put(STORE_NAME, project);
  return project;
}

function cloneProject(project) {
  return {
    ...project,
    files: project.files.map((file) => ({ ...file })),
  };
}
