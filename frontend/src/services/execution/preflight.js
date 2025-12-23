const ALLOWED_MODULES = new Set([
  "math",
  "json",
  "csv",
  "datetime",
  "random",
  "re",
  "statistics",
  "itertools",
  "functools",
  "collections",
  "typing",
  "pathlib",
  "os",
  "sys",
  "time",
  "string",
  "decimal",
  "fractions",
  "hashlib",
  "base64",
  "uuid",
  "enum",
  "dataclasses",
  "numpy",
  "pandas",
]);

const FORBIDDEN_PATTERNS = [
  { pattern: /\bos\.system\s*\(/, message: "os.system is not allowed in browser mode." },
  { pattern: /\bsubprocess\b/, message: "subprocess is not allowed in browser mode." },
  { pattern: /\bsocket\b/, message: "socket is not allowed in browser mode." },
  { pattern: /\brequests\b/, message: "network access is not allowed in browser mode." },
  { pattern: /\burllib\b/, message: "network access is not allowed in browser mode." },
];

const IMPORT_REGEX = /^\s*(?:from|import)\s+([a-zA-Z0-9_\.]+)/gm;
const MAX_PROJECT_BYTES = 5 * 1024 * 1024;

function isLocalModule(moduleName, projectFiles) {
  const modulePath = `${moduleName.replace(/\./g, "/")}.py`;
  const packagePath = `${moduleName.replace(/\./g, "/")}/__init__.py`;
  return projectFiles.some(
    (file) =>
      file.path === modulePath ||
      file.path === packagePath ||
      (file.type === "folder" && file.path === moduleName.replace(/\./g, "/")),
  );
}

export function preflightCheck(project) {
  const errors = [];
  const warnings = [];
  const encoder = new TextEncoder();
  const pythonFiles = project.files.filter(
    (file) => file.type === "file" && file.path.endsWith(".py"),
  );

  let totalBytes = 0;
  for (const file of project.files) {
    if (file.type !== "file") {
      continue;
    }
    if (file.encoding === "binary") {
      totalBytes += file.content?.byteLength || 0;
    } else {
      totalBytes += encoder.encode(file.content || "").byteLength;
    }
  }
  if (totalBytes > MAX_PROJECT_BYTES) {
    errors.push("Project size exceeds the browser runtime limit.");
  }

  for (const file of pythonFiles) {
    const content = file.content || "";
    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.pattern.test(content)) {
        errors.push(rule.message);
      }
    }

    IMPORT_REGEX.lastIndex = 0;
    let match;
    while ((match = IMPORT_REGEX.exec(content))) {
      const moduleName = match[1].split(".")[0];
      if (isLocalModule(moduleName, project.files)) {
        continue;
      }
      if (!ALLOWED_MODULES.has(moduleName)) {
        errors.push(`Unsupported library in browser mode: ${moduleName}`);
      }
      if (moduleName === "pandas") {
        warnings.push("pandas can be slow in browser mode.");
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
  };
}
