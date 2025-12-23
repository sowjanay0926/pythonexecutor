# Project Idea Notes

## Summary
- Web app that lets users describe a task, generate Python code with AI, and execute it in the browser using Pyodide (zero server execution cost).

## Goals
- Provide a zero-install Python coding experience in the browser.
- Allow users to generate, edit, and run Python scripts quickly.
- Make execution safe and predictable with clear outputs and limits.
- Provide graceful error handling and recovery paths.

## Target Users
- Learners experimenting with Python.
- Non-technical users who want quick scripts.
- Developers needing a fast sandbox for small tasks.

## Core Features (no implementation yet)
- Prompt-to-code generation for Python.
- In-browser editor to review and tweak generated code.
- Allow users to write their own Python code from scratch.
- Run button with output, errors, and execution logs.
- Allow users to choose execution mode (browser or remote), plus an auto mode.
- Example prompts/templates to guide new users.
- Save projects and reopen later to run again.
- Project file system with folders, files, and packages.
- Download option for projects (e.g., zip export).
- Upload or import data files for scripts (e.g., csv, xlsx, json, txt).

## Constraints
- No local device setup or local compiler/runtime.
- Safe execution environment with resource limits.
- Keep experience fast; avoid long cold starts.
- Production runs only in the browser (static hosting).

## Requirements
### Functional
- Users can generate Python code from a prompt.
- Users can edit generated code and also write their own code.
- Users can run code and see stdout, stderr, and runtime errors.
- Users can view execution status (running, complete, failed, timed out).
- Users can access example prompts/templates.
- Users can save projects and reopen them later.
- Users can create multiple files and folders in a project.
- Users can run code that spans multiple files/packages.
- Users can download a project as an archive.
- Users can upload data files for scripts (csv, xlsx, json, txt).
- Users can access uploaded files from code in a project.

### Non-Functional
- Fast feedback: short execution and load times.
- Security: sandboxed execution with strict limits.
- Reliability: consistent results for same code/input.
- Usability: simple, low-friction UI.
- Observability: basic logs/metrics for runs.
- Data handling: size limits and safe parsing for uploads.
- Resilience: graceful fallbacks and recovery on failures.

## Design Principles
- Safe by default with explicit user control.
- Progressive enhancement: start simple, unlock advanced features as needed.
- Graceful degradation: always show a next step when something fails.
- Transparent state: clear run status and actionable errors.
- Fast iteration: quick edits, reruns, and resets.

## Fallbacks and Error Handling
- Execution: auto mode tries browser first, then suggests remote on unsupported libraries or resource limits.
- AI: if generation fails, provide a basic template and allow manual edits.
- Uploads: validate types/sizes; show fix tips and allow retry.
- Saves: autosave drafts to avoid loss; restore last session.

## Plan (high level)
1) Discovery and design
2) Choose execution model and safety limits
3) Build MVP user flow
4) Add guardrails and UX polish
5) Validate with users and iterate

## Step-by-Step Approach (no implementation)
### 1) Discovery and design
- Define top 3 user journeys (generate, edit, run).
- Decide success metrics (time to first run, run success rate).
- Sketch UI layout and system flow.

### 2) Execution model and safety
- Compare browser-based runtimes vs. remote sandbox.
- Decide limits (cpu, memory, timeouts, no network or limited).
- Define allowed libraries and filesystem access rules.

### 3) MVP user flow
- Basic UI: prompt box, editor, run button, output pane.
- AI flow: prompt -> code -> editor.
- Execution flow: editor -> run -> output.

### 4) Guardrails and UX polish
- Add clear error messages and timeouts.
- Add templates and prompt tips.
- Add "reset" and "copy" actions.

### 5) Validation and iteration
- Collect feedback from a few target users.
- Track failures and refine safety limits.
- Improve prompts and examples.

## Risks and Mitigations
- Risk: unsafe code execution.
  - Mitigation: strict sandboxing, timeouts, no network.
- Risk: slow or unreliable runs.
  - Mitigation: lightweight runtime and caching.
- Risk: AI outputs wrong or harmful code.
  - Mitigation: warnings, review step, allow edits.

## Success Metrics
- Time to first run under 60 seconds.
- At least 80 percent of runs complete without errors.
- User satisfaction feedback on ease of use.
- Less than 5 percent sessions end without a clear recovery option.

## Open Questions
- Which browser-only libraries should be supported out of the box?
- How will code safety be enforced (timeouts, file/network access)?
- How will projects be stored (local browser storage vs. remote accounts)?
- Will users be able to share projects or publish links?
- Which file types are supported beyond csv, xlsx, json, txt?
- What are the auto mode thresholds for switching to remote execution?
