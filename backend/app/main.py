from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Dict, List, Optional
import base64
import io
import time
import uuid
from pathlib import Path
import zipfile

app = FastAPI(title="Hybrid Python Web Executor (Dev Only)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_ROOT = Path(__file__).resolve().parent.parent / "uploads"
UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)

PROJECTS: Dict[str, "Project"] = {}
UPLOADS: Dict[str, List["UploadMeta"]] = {}


def now_ms() -> int:
    return int(time.time() * 1000)


def new_id() -> str:
    return uuid.uuid4().hex


class GenerateRequest(BaseModel):
    prompt: str
    project_id: Optional[str] = None
    target_path: Optional[str] = None


class FileItem(BaseModel):
    id: str
    path: str
    type: str
    encoding: Optional[str] = "utf-8"
    content: Optional[str] = None
    content_base64: Optional[str] = None


class Project(BaseModel):
    id: str
    name: str
    entry_file: str
    files: List[FileItem]
    created_at: int
    updated_at: int


class ProjectCreate(BaseModel):
    name: str
    entry_file: Optional[str] = "main.py"
    files: Optional[List[FileItem]] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    entry_file: Optional[str] = None
    files: Optional[List[FileItem]] = None


class FileCreate(BaseModel):
    path: str
    type: str
    encoding: Optional[str] = "utf-8"
    content: Optional[str] = None
    content_base64: Optional[str] = None


class FileUpdate(BaseModel):
    path: Optional[str] = None
    encoding: Optional[str] = None
    content: Optional[str] = None
    content_base64: Optional[str] = None


class UploadMeta(BaseModel):
    id: str
    project_id: str
    filename: str
    size_bytes: int
    mime_type: Optional[str] = None
    storage_path: str
    uploaded_at: int


def ensure_default_project() -> None:
    if "default" in PROJECTS:
        return
    timestamp = now_ms()
    PROJECTS["default"] = Project(
        id="default",
        name="Untitled Project",
        entry_file="main.py",
        files=[
            FileItem(
                id="main.py",
                path="main.py",
                type="file",
                encoding="utf-8",
                content="print('Hello from the backend stub')\n",
            ),
            FileItem(id="src", path="src", type="folder"),
            FileItem(id="data", path="data", type="folder"),
        ],
        created_at=timestamp,
        updated_at=timestamp,
    )


def get_project(project_id: str) -> Project:
    project = PROJECTS.get(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")
    return project


def find_file(project: Project, path: str) -> Optional[int]:
    for index, item in enumerate(project.files):
        if item.path == path or item.id == path:
            return index
    return None


def file_to_bytes(file_item: FileItem) -> bytes:
    if file_item.encoding == "binary":
        if file_item.content_base64:
            return base64.b64decode(file_item.content_base64)
        if file_item.content:
            try:
                return base64.b64decode(file_item.content)
            except Exception:
                return b""
        return b""
    return (file_item.content or "").encode("utf-8")


def safe_filename(name: str) -> str:
    cleaned = "".join(char for char in name if char.isalnum() or char in ("-", "_"))
    return cleaned or "project"


@app.on_event("startup")
def on_startup() -> None:
    ensure_default_project()


@app.get("/")
def root() -> dict:
    return {
        "message": "Hybrid Python Web Executor backend (dev only).",
        "docs": "/docs",
    }


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/ai/generate")
def generate_code(payload: GenerateRequest) -> dict:
    # Dev-only stub. Do NOT execute user code here.
    return {
        "code": "# AI generation stub (dev only)\n"
        "print('Hello from the AI stub')\n"
    }


@app.get("/projects")
def list_projects() -> List[Project]:
    ensure_default_project()
    return list(PROJECTS.values())


@app.post("/projects")
def create_project(payload: ProjectCreate) -> Project:
    project_id = new_id()
    timestamp = now_ms()
    project = Project(
        id=project_id,
        name=payload.name,
        entry_file=payload.entry_file or "main.py",
        files=payload.files or [],
        created_at=timestamp,
        updated_at=timestamp,
    )
    PROJECTS[project_id] = project
    return project


@app.get("/projects/{project_id}")
def get_project_by_id(project_id: str) -> Project:
    return get_project(project_id)


@app.put("/projects/{project_id}")
def update_project(project_id: str, payload: ProjectUpdate) -> Project:
    project = get_project(project_id)
    data = project.dict()
    if payload.name is not None:
        data["name"] = payload.name
    if payload.entry_file is not None:
        data["entry_file"] = payload.entry_file
    if payload.files is not None:
        data["files"] = payload.files
    data["updated_at"] = now_ms()
    updated = Project(**data)
    PROJECTS[project_id] = updated
    return updated


@app.delete("/projects/{project_id}")
def delete_project(project_id: str) -> dict:
    project = get_project(project_id)
    if project_id == "default":
        raise HTTPException(status_code=400, detail="Default project cannot be deleted.")
    PROJECTS.pop(project_id, None)
    UPLOADS.pop(project_id, None)
    uploads_dir = UPLOAD_ROOT / project_id
    if uploads_dir.exists():
        for item in uploads_dir.glob("*"):
            item.unlink(missing_ok=True)
        uploads_dir.rmdir()
    return {"status": "deleted"}


@app.get("/projects/{project_id}/files")
def list_files(project_id: str) -> List[FileItem]:
    project = get_project(project_id)
    return project.files


@app.post("/projects/{project_id}/files")
def create_file(project_id: str, payload: FileCreate) -> FileItem:
    project = get_project(project_id)
    if find_file(project, payload.path) is not None:
        raise HTTPException(status_code=409, detail="File already exists.")
    file_item = FileItem(
        id=payload.path,
        path=payload.path,
        type=payload.type,
        encoding=payload.encoding,
        content=payload.content,
        content_base64=payload.content_base64,
    )
    project.files.append(file_item)
    project.updated_at = now_ms()
    PROJECTS[project_id] = project
    return file_item


@app.put("/projects/{project_id}/files/{file_path:path}")
def update_file(project_id: str, file_path: str, payload: FileUpdate) -> FileItem:
    project = get_project(project_id)
    index = find_file(project, file_path)
    if index is None:
        raise HTTPException(status_code=404, detail="File not found.")
    file_item = project.files[index]
    data = file_item.dict()
    if payload.path is not None:
        data["path"] = payload.path
        data["id"] = payload.path
    if payload.encoding is not None:
        data["encoding"] = payload.encoding
    if payload.content is not None:
        data["content"] = payload.content
        data["content_base64"] = None
    if payload.content_base64 is not None:
        data["content_base64"] = payload.content_base64
        data["content"] = None
    updated = FileItem(**data)
    project.files[index] = updated
    project.updated_at = now_ms()
    PROJECTS[project_id] = project
    return updated


@app.delete("/projects/{project_id}/files/{file_path:path}")
def delete_file(project_id: str, file_path: str) -> dict:
    project = get_project(project_id)
    index = find_file(project, file_path)
    if index is None:
        raise HTTPException(status_code=404, detail="File not found.")
    project.files.pop(index)
    project.updated_at = now_ms()
    PROJECTS[project_id] = project
    return {"status": "deleted"}


@app.post("/projects/{project_id}/uploads")
async def upload_file(project_id: str, file: UploadFile = File(...)) -> UploadMeta:
    get_project(project_id)
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename.")
    safe_name = Path(file.filename).name
    project_dir = UPLOAD_ROOT / project_id
    project_dir.mkdir(parents=True, exist_ok=True)
    storage_path = project_dir / safe_name
    contents = await file.read()
    storage_path.write_bytes(contents)

    upload = UploadMeta(
        id=new_id(),
        project_id=project_id,
        filename=safe_name,
        size_bytes=len(contents),
        mime_type=file.content_type,
        storage_path=str(storage_path),
        uploaded_at=now_ms(),
    )
    UPLOADS.setdefault(project_id, []).append(upload)
    return upload


@app.get("/projects/{project_id}/uploads")
def list_uploads(project_id: str) -> List[UploadMeta]:
    get_project(project_id)
    return UPLOADS.get(project_id, [])


@app.delete("/projects/{project_id}/uploads/{upload_id}")
def delete_upload(project_id: str, upload_id: str) -> dict:
    get_project(project_id)
    uploads = UPLOADS.get(project_id, [])
    remaining = []
    removed = None
    for upload in uploads:
        if upload.id == upload_id:
            removed = upload
        else:
            remaining.append(upload)
    if removed:
        path = Path(removed.storage_path)
        if path.exists():
            path.unlink(missing_ok=True)
        UPLOADS[project_id] = remaining
        return {"status": "deleted"}
    raise HTTPException(status_code=404, detail="Upload not found.")


@app.get("/projects/{project_id}/export")
def export_project(project_id: str) -> StreamingResponse:
    project = get_project(project_id)
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for file_item in project.files:
            if file_item.type != "file":
                continue
            zip_file.writestr(file_item.path, file_to_bytes(file_item))
        for upload in UPLOADS.get(project_id, []):
            path = Path(upload.storage_path)
            if path.exists():
                zip_file.write(path, arcname=f"data/{upload.filename}")
    buffer.seek(0)
    filename = safe_filename(project.name)
    headers = {"Content-Disposition": f"attachment; filename={filename}.zip"}
    return StreamingResponse(buffer, media_type="application/zip", headers=headers)


@app.post("/runs/preflight")
def preflight_check(project_id: Optional[str] = None) -> dict:
    if project_id:
        get_project(project_id)
    return {
        "recommended_mode": "browser",
        "reasons": ["Phase-1 is browser-only."],
    }


@app.post("/runs")
def create_run() -> dict:
    return {
        "status": "unavailable",
        "message": "Remote execution is not available in Phase-1.",
    }
