import { BrowserExecutor } from "./browserExecutor";
import { RemoteExecutor } from "./remoteExecutor";
import { preflightCheck } from "./preflight";

export const ExecutionMode = {
  BROWSER: "browser",
  REMOTE: "remote",
  AUTO: "auto",
};

const DEFAULT_TIMEOUT_MS = 8000;

export class ExecutionService {
  constructor() {
    this.browserExecutor = new BrowserExecutor();
    this.remoteExecutor = new RemoteExecutor();
  }

  async run({ project, entryFile, mode, timeoutMs }) {
    const preflight = preflightCheck(project);
    if (!preflight.ok) {
      return {
        status: "error",
        stdout: "",
        stderr: preflight.errors.join("\n"),
        warnings: preflight.warnings,
        nextAction: "switch-mode",
      };
    }

    const resolvedMode = mode === ExecutionMode.AUTO ? ExecutionMode.BROWSER : mode;

    if (resolvedMode === ExecutionMode.BROWSER) {
      try {
        const result = await this.browserExecutor.run({
          project,
          entryFile,
          packages: this.detectPackages(project),
          timeoutMs: timeoutMs || DEFAULT_TIMEOUT_MS,
        });
        return {
          ...result,
          warnings: preflight.warnings,
          status: result.status || "success",
        };
      } catch (error) {
        return {
          status: "error",
          stdout: "",
          stderr: error?.message || "Execution failed.",
          warnings: preflight.warnings,
        };
      }
    }

    try {
      await this.remoteExecutor.run();
    } catch (error) {
      return {
        status: "error",
        stdout: "",
        stderr: error?.message || "Remote execution is not available.",
        warnings: preflight.warnings,
        nextAction: "switch-mode",
      };
    }

    return {
      status: "error",
      stdout: "",
      stderr: "Remote execution is not available.",
      warnings: preflight.warnings,
    };
  }

  detectPackages(project) {
    const packages = new Set();
    for (const file of project.files) {
      if (file.type !== "file" || !file.path.endsWith(".py")) {
        continue;
      }
      if (file.content?.includes("numpy")) {
        packages.add("numpy");
      }
      if (file.content?.includes("pandas")) {
        packages.add("pandas");
      }
    }
    return Array.from(packages);
  }
}
