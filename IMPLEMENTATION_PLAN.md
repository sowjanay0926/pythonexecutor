# Implementation Plan

## Product Summary
Build a web app that lets users generate Python code with AI, edit or write their own code, run it in a sandboxed environment, and manage multi-file projects with data uploads and downloads.

## Scope and Assumptions
- Web-first experience with no local setup.
- Sandboxed execution with strict limits.
- Projects can be saved, reopened, and exported.
- Multi-file project structure (packages, folders, files).
- Execution supports Browser, Remote, and Auto modes.
- Phase-1 production is browser-only (static hosting, no server execution).
- FastAPI is dev-only and removable in production Phase-1.

## Functional Requirements
- Prompt-to-code generation.
- Editor for manual code writing and editing.
- Run code and show stdout/stderr/errors.
- Let users choose execution mode (Browser or Remote) per run or per project.
- Provide Auto mode with fallback from Browser to Remote.
- Project file system (folders, files, packages).
- Save/open projects and export as zip.
- Data uploads (csv, xlsx, json, txt; optional: tsv, yaml, parquet).
- Access uploaded files from code.

## Non-Functional Requirements
- Fast UI response and short run times.
- Sandbox security: CPU/memory/time limits.
- Reliable execution and predictable outputs.
- Clear error messages and run status.
- Basic observability (logs/metrics).
- Graceful failure: users always get a next step.

## Architecture Overview
- **Frontend**: web UI with prompt input, editor, file tree, output pane.
- **Backend**: API for AI generation, project storage, run orchestration.
- **Execution**: sandboxed Python runtime (browser-based or remote).
- **Storage**: project metadata + files + uploads (IndexedDB in Phase-1).

## Execution Model Options
### Option A: Browser-based runtime
- Pros: low latency, no server costs for runs.
- Cons: limited libraries, heavier client, larger bundle.

### Option B: Remote sandbox
- Pros: full Python libs, controlled environment, scalable.
- Cons: requires infrastructure, latency, costs.
- Phase-1: not enabled.

## Dynamic Execution Strategy
- Default to Auto mode.
- Preflight check inspects imports, file sizes, and runtime limits.
- If Browser is compatible: run in browser.
- If not compatible: suggest Remote with a one-click switch.
- If Remote fails: show actionable error and keep code intact for retry.

## Data Model (Conceptual)
- **Project**: id, name, created_at, updated_at.
- **File**: id, project_id, path, content, type.
- **Run**: id, project_id, entry_file, status, logs, timestamps.
- **Upload**: id, project_id, filename, size, type, storage_path.

## Core User Flows
1) Generate: prompt -> AI -> editor -> run -> output.
2) Edit: open project -> modify files -> run -> output.
3) Data: upload file -> reference in code -> run -> output.
4) Export: project -> download zip.

## Security and Safety
- Execution timeouts and memory limits.
- No network by default; allowlist if needed.
- File access limited to project workspace and uploads.
- Strip dangerous imports if required.

## Error Handling and Recovery
- Standardize error types: validation, execution, timeout, system.
- Map each error to a user action (retry, switch mode, edit code).
- Autosave before runs to prevent data loss.
- Retry on transient failures with backoff.

## UI/UX Outline
- Left: file tree + actions (new file/folder, upload).
- Center: editor with tabs for files.
- Top: prompt input + generate button.
- Bottom/right: output console and run status.

## Implementation Phases
### Phase 0: Decisions and standards
- Choose execution model defaults and limits.
- Define error taxonomy and user messaging patterns.
- Define storage model (local vs. account-based).

### Phase 1: MVP (core loop)
- Prompt input -> code generation -> editor -> run -> output.
- Single-file project and basic console.
- Browser-only execution with Pyodide.

### Phase 2: Projects and file system
- Multi-file support, folder tree, save/open.
- Export as zip.

### Phase 3: Data uploads
- File uploads and code access path.
- Safe parsing and size limits.

### Phase 4: Safety + polish
- Clear errors, status, timeouts.
- Templates and prompt tips.
- Auto mode fallback UX and recovery flows.

### Phase 5: Analytics + iteration
- Basic logs/metrics.
- User feedback loop.

## Step-by-Step Implementation (Detailed)
1) UX flow map and wireframes for generate/edit/run.
2) Core editor + console + run status state model.
3) Add autosave and draft recovery.
4) Implement AI generate flow and error fallback.
5) Implement execution pipeline (browser runtime).
6) Add Auto mode with preflight checks and future remote hooks.
7) Add project file system and export.
8) Add uploads and safe parsing limits.
9) Add observability and run diagnostics.
10) User testing and iterate on failure paths.

## Testing Strategy
- Unit tests for project/file operations.
- Integration tests for run workflow.
- Security tests for sandbox boundaries.
- UI tests for core user flows.
- Failure-path tests for fallbacks and error recovery.

## Open Decisions
- Execution model selection.
- Storage model (local vs. account-based).
- Supported file types and size limits.
- Authentication and sharing (optional).
