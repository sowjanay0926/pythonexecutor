let pyodideReady = null;
let pyodide = null;
let pyodideScriptUrl = null;

async function initPyodide(pyodideUrl) {
  if (!pyodideReady) {
    pyodideScriptUrl = pyodideUrl;
    pyodideReady = (async () => {
      importScripts(pyodideUrl);
      pyodide = await loadPyodide();
      return pyodide;
    })();
  }
  return pyodideReady;
}

function ensureDir(path) {
  const parts = path.split("/").filter(Boolean);
  let current = "";
  for (const part of parts) {
    current += `/${part}`;
    try {
      pyodide.FS.mkdir(current);
    } catch (error) {
      // ignore if exists
    }
  }
}

function clearWorkspace() {
  const root = "/workspace";
  try {
    const entries = pyodide.FS.readdir(root).filter((entry) => entry !== "." && entry !== "..");
    for (const entry of entries) {
      const fullPath = `${root}/${entry}`;
      removePath(fullPath);
    }
  } catch (error) {
    // ignore
  }
}

function removePath(path) {
  try {
    const stat = pyodide.FS.stat(path);
    if (pyodide.FS.isDir(stat.mode)) {
      const entries = pyodide.FS.readdir(path).filter((entry) => entry !== "." && entry !== "..");
      for (const entry of entries) {
        removePath(`${path}/${entry}`);
      }
      pyodide.FS.rmdir(path);
    } else {
      pyodide.FS.unlink(path);
    }
  } catch (error) {
    // ignore
  }
}

function writeFiles(files) {
  ensureDir("/workspace");
  for (const file of files) {
    const targetPath = `/workspace/${file.path}`;
    const dir = targetPath.split("/").slice(0, -1).join("/");
    ensureDir(dir);
    if (file.encoding === "binary") {
      pyodide.FS.writeFile(targetPath, new Uint8Array(file.content));
    } else {
      pyodide.FS.writeFile(targetPath, file.content, { encoding: "utf8" });
    }
  }
}

function resetStdIo(stdout, stderr) {
  pyodide.setStdout({
    batched: (msg) => stdout.push(msg),
  });
  pyodide.setStderr({
    batched: (msg) => stderr.push(msg),
  });
}

function buildBootstrap(entryFile) {
  return `
import os
import runpy
import sys

def _blocked(*args, **kwargs):
    raise RuntimeError("This operation is not allowed in browser mode.")

try:
    import subprocess
    subprocess.Popen = _blocked
    subprocess.call = _blocked
except Exception:
    pass

try:
    import socket
    socket.socket = _blocked
except Exception:
    pass

os.system = _blocked
os.chdir("/workspace")
sys.path.insert(0, "/workspace")
runpy.run_path("${entryFile}", run_name="__main__")
`;
}

self.onmessage = async (event) => {
  const { id, type, payload } = event.data;
  try {
    if (type === "init") {
      await initPyodide(payload.pyodideUrl);
      self.postMessage({ id, type: "result", payload: { status: "ready" } });
      return;
    }

    if (type === "run") {
      if (!pyodideScriptUrl) {
        throw new Error("Pyodide runtime not initialized.");
      }
      await initPyodide(pyodideScriptUrl);
      if (!payload.entryFile) {
        throw new Error("Entry file is required.");
      }

      const stdout = [];
      const stderr = [];
      resetStdIo(stdout, stderr);
      clearWorkspace();
      writeFiles(payload.files || []);

      if (payload.packages?.length) {
        await pyodide.loadPackage(payload.packages);
      }

      const globals = pyodide.toPy({});
      try {
        await pyodide.runPythonAsync(buildBootstrap(payload.entryFile), { globals });
      } finally {
        globals.destroy();
      }

      self.postMessage({
        id,
        type: "result",
        payload: {
          status: "success",
          stdout: stdout.join(""),
          stderr: stderr.join(""),
        },
      });
      return;
    }

    self.postMessage({
      id,
      type: "error",
      payload: { message: "Unknown worker message type." },
    });
  } catch (error) {
    self.postMessage({
      id,
      type: "error",
      payload: { message: error?.message || String(error) },
    });
  }
};
