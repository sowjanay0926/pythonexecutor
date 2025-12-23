# Hybrid Python Web Executor (Phase-1)

Browser-only Python execution using Pyodide with a dev-only FastAPI backend.

## Frontend (required)
```bash
cd frontend
npm install
npm run dev
```

## App Pages
- `/` Home
- `/dashboard` Dashboard
- `/workspace` Workspace
- `/projects` Projects
- `/templates` Templates
- `/docs` Docs
- `/settings` Settings
- `/help` Help
- `/about` About

## Backend (dev-only, optional)
This FastAPI app exists for local development and future phases only.
It must not execute user Python code in Phase-1 production.

```bash
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000 --app-dir backend
```

## Notes
- Phase-1 production is static hosting only (no server-side execution).
- Pyodide runs Python code in the browser.
