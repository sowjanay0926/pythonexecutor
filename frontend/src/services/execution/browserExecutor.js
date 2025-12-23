const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js";

let workerInstance;
let workerReady;
let pending = new Map();

function ensureWorker() {
  if (!workerInstance) {
    workerInstance = new Worker(new URL("../../workers/pyodide.worker.js", import.meta.url));

    workerInstance.onmessage = (event) => {
      const { id, type, payload } = event.data;
      const entry = pending.get(id);
      if (!entry) {
        return;
      }
      if (type === "result") {
        entry.resolve(payload);
      } else if (type === "error") {
        entry.reject(payload);
      }
      pending.delete(id);
    };

    workerReady = sendMessage("init", { pyodideUrl: PYODIDE_CDN });
  }
  return workerReady;
}

function sendMessage(type, payload, transfer = []) {
  return new Promise((resolve, reject) => {
    const id = crypto.randomUUID();
    pending.set(id, { resolve, reject });
    workerInstance.postMessage({ id, type, payload }, transfer);
  });
}

export class BrowserExecutor {
  async run({ project, entryFile, packages, timeoutMs }) {
    await ensureWorker();
    const transfer = [];
    const filePayload = project.files
      .filter((file) => file.type === "file")
      .map((file) => {
        if (file.encoding === "binary") {
          if (file.content instanceof ArrayBuffer) {
            transfer.push(file.content);
          }
          return {
            path: file.path,
            encoding: "binary",
            content: file.content,
          };
        }
        return {
          path: file.path,
          encoding: "utf-8",
          content: file.content || "",
        };
      });

    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        if (workerInstance) {
          workerInstance.terminate();
          workerInstance = null;
          workerReady = null;
          pending = new Map();
        }
        reject({ message: "Execution exceeded allowed time.", type: "TIMEOUT" });
      }, timeoutMs);
    });

    const runPromise = sendMessage(
      "run",
      {
        entryFile,
        files: filePayload,
        packages,
      },
      transfer,
    );

    try {
      const result = await Promise.race([runPromise, timeoutPromise]);
      clearTimeout(timeoutId);
      return result;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
}
