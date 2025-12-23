# High-Level Design (HLD)

## Overview
The system is a web app that lets users generate Python code with AI, edit or write their own code, run it in a sandbox, manage multi-file projects, upload data files, and export projects.

## Goals
- Zero-install, browser-based experience.
- Safe and predictable code execution.
- Multi-file projects with save/open and download.
- Support common data formats (csv, xlsx, json, txt).

## Design Principles
- Progressive enhancement with Auto mode defaults.
- Graceful degradation with clear recovery actions.
- Stateless run execution with deterministic outputs.
- Explicit boundaries between UI, storage, and execution.

## Assumptions
- Execution happens in a sandboxed environment.
- Project storage is either local-only or account-based (decision pending).
- Network access is disabled by default during execution.
- Users can select an execution mode per run or per project.
- Auto mode is the default and can fall back from Browser to Remote.
- Phase-1 production is browser-only with static hosting.

## Architecture (Logical)
Client (Browser UI)
  -> API Gateway
    -> AI Generation Service
    -> Project Service
    -> Run Orchestrator
       -> Execution Workers (Sandboxed Python)
    -> File Storage Service
  -> Browser Runtime (optional, WebAssembly)

Dev-only:
  -> FastAPI (local mock APIs and future remote contracts)

## Components
### Frontend
- Prompt input and AI generation trigger.
- Code editor with file tabs.
- File tree for folders and packages.
- Run controls and output console.
- Upload and export UI.
- Compatibility check for Auto mode.

### API Gateway
- Auth (optional), request validation, rate limiting.
- Routes requests to internal services.

### AI Generation Service
- Takes prompt and returns generated Python code.
- Enforces prompt and output limits.

### Project Service
- CRUD for projects and files.
- Maintains file tree metadata.

### Run Orchestrator
- Creates run records and dispatches jobs.
- Tracks status and collects logs.

### Execution Workers
- Run Python code in isolated containers.
- Enforce resource limits and file access rules.

### File Storage Service
- Stores project files and uploads.
- Provides export (zip) packaging.

## Data Flow
### Generate
1) User enters prompt.
2) AI service returns code.
3) Code appears in editor.

### Run
1) User clicks Run.
2) User selects execution mode (Browser, Remote, or Auto).
3) If Auto: compatibility check decides Browser vs. Remote.
4) If Browser: code runs in browser runtime and returns output.
5) If Remote: Run Orchestrator creates run job.
6) Execution Worker runs code in sandbox.
7) Logs and status returned to UI.

### Upload
1) User uploads data file.
2) File stored with project.
3) Code can access file via workspace path.

### Export
1) User requests export.
2) Storage packages project into zip.
3) User downloads archive.

## Deployment View
- Web frontend hosted as static assets.
- Backend services in containers (future).
- Execution workers scale horizontally (future).
- Storage for projects and uploads (IndexedDB locally in Phase-1).

## Security Considerations
- Sandbox isolation with CPU/memory/time limits.
- No network access by default during execution.
- File access restricted to project workspace.
- Input validation and rate limiting.

## Resilience and Fallback Strategy
- Auto mode falls back to Remote on unsupported libraries or resource limits.
- Preserve user code and state on any run failure.
- Provide clear next actions: retry, edit, or switch mode.
- Retry transient API failures with backoff.

## Observability
- Logs: API requests, run status, errors.
- Metrics: run duration, success rate, queue time.

## Open Decisions
- Browser-based runtime vs. remote sandbox (or both).
- Local storage vs. account-based storage.
- Authentication and sharing model.
