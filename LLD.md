# Low-Level Design (LLD)

## Modules and Responsibilities
### Frontend
- PromptPanel: collect user prompt and trigger AI generation.
- EditorArea: edit code, manage tabs per file.
- FileTree: create/rename/delete files and folders.
- RunConsole: show stdout/stderr, status, and errors.
- RunModeSelector: choose Browser, Remote, or Auto execution.
- CompatibilityChecker: preflight checks for Auto mode.
- UploadPanel: upload data files and show sizes.
- ExportButton: download project zip.

### Backend
- ApiService: authentication (optional), validation, routing.
- ProjectService: project and file CRUD, file tree operations.
- AiService: prompt handling and code generation.
- RunService: run lifecycle, status tracking.
- ExecutionService: sandbox creation and code execution.
- StorageService: file storage, export packaging.

Dev-only note:
- Backend APIs are optional for Phase-1 and must not execute user code.

### Execution Layer
- ExecutionService: resolves execution mode and handles fallbacks.
- BrowserExecutor: runs Pyodide in the browser (Phase-1).
- RemoteExecutor: interface only (future).

## Data Model
### Project
- id (string)
- name (string)
- created_at (timestamp)
- updated_at (timestamp)

### File
- id (string)
- project_id (string)
- path (string)
- content (text)
- type (enum: file, folder)
- updated_at (timestamp)

### Run
- id (string)
- project_id (string)
- entry_file (string)
- execution_mode (enum: browser, remote, auto)
- status (enum: queued, running, success, failed, timeout)
- stdout (text)
- stderr (text)
- started_at (timestamp)
- finished_at (timestamp)

### Upload
- id (string)
- project_id (string)
- filename (string)
- size_bytes (int)
- mime_type (string)
- storage_path (string)
- uploaded_at (timestamp)

## API Endpoints (Draft)
### Projects
- GET /projects
- POST /projects
- GET /projects/{id}
- PUT /projects/{id}
- DELETE /projects/{id}

### Files
- GET /projects/{id}/files
- POST /projects/{id}/files
- PUT /projects/{id}/files/{file_id}
- DELETE /projects/{id}/files/{file_id}

### AI
- POST /ai/generate
  - Request: { prompt, project_id, target_path }
  - Response: { code }

### Runs
- POST /projects/{id}/runs
  - Request: { entry_file, execution_mode }
  - Response: { run_id, status }
- GET /runs/{run_id}
  - Response: { status, stdout, stderr, timing }

### Preflight (Optional)
- POST /runs/preflight
  - Request: { project_id, entry_file }
  - Response: { recommended_mode, reasons }

### Uploads
- POST /projects/{id}/uploads
- GET /projects/{id}/uploads
- DELETE /projects/{id}/uploads/{upload_id}

### Export
- GET /projects/{id}/export

## File System Layout (Logical)
- /workspace/{project_id}/
  - src/
  - data/
  - main.py
  - requirements.txt (optional)

## Storage (Phase-1)
- IndexedDB stores project metadata and files locally.
- Autosave persists edits and uploads without a backend.

## Execution Sandbox Details
- Containerized Python runtime.
- CPU limit: configurable (e.g., 1 core).
- Memory limit: configurable (e.g., 256-512 MB).
- Timeout: configurable (e.g., 5-10 seconds).
- Filesystem: read/write only to project workspace.
- Network: disabled by default.

## Browser Runtime Notes
- Runs in user browser with a virtual filesystem.
- File access limited to project files loaded into runtime.
- Library support is limited compared to full Python.

## Auto Mode Compatibility Rules (Draft)
- If imports require native extensions, choose Remote.
- If total project size exceeds browser limit, choose Remote.
- If user explicitly selects Remote, bypass checks.

## Fallback Logic
- Auto mode runs in Browser when compatible.
- On Browser failure, prompt to switch to Remote with one click.
- On Remote failure, keep code intact and show next actions.

Phase-1 enforcement:
- Auto and Browser modes both resolve to browser execution.
- Remote mode returns a clear "not available" error.

## Run Lifecycle
1) Run created with status queued.
2) If auto mode: run preflight or local compatibility check.
3) If browser mode: execute in browser runtime and return output.
4) If remote mode: execution worker pulls job.
5) Status set to running.
6) On completion, set to success or failed.
7) On timeout, set to timeout.

## Upload Flow
1) Validate file type and size.
2) Store file in project data directory.
3) Save Upload record.
4) Provide path reference to the user.

## Export Flow
1) Collect project files and uploads.
2) Package into zip.
3) Return download URL/stream.

## Permissions Model (Draft)
- Private by default.
- Optional auth for saving/sharing.
- Read/write scoped to project ownership.

## Error Handling
- Validation errors return 4xx with message.
- Execution errors return run status failed with stderr.
- System errors return 5xx with request id.
- Map errors to user actions (retry, edit, switch mode).

## Error Model (Draft)
- VALIDATION_ERROR: invalid input or file type; show fix tips.
- UNSUPPORTED_LIB: library not supported in Browser; suggest Remote.
- RUNTIME_ERROR: Python exception; show traceback and file link.
- TIMEOUT: execution exceeded limit; suggest optimization or Remote.
- STORAGE_ERROR: save/open/export failed; retry and keep local draft.
- AI_ERROR: generation failed; show template and allow manual edits.

## Limits
- Max file size per upload (configurable).
- Max total storage per project (configurable).
- Max run duration (configurable).

## Testing Notes
- Mock AI responses for UI flows.
- Test run lifecycle transitions.
- Upload validation and export correctness.
