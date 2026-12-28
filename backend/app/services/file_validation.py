"""File upload validation and safe download filename helpers."""

import re
from pathlib import Path
from typing import Tuple

from fastapi import HTTPException, UploadFile, status

from app.config import get_settings

ALLOWED_RESUME_CONTENT_TYPES = {
    ".pdf": {"application/pdf"},
    ".docx": {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/octet-stream",
    },
}

_SAFE_FILENAME_RE = re.compile(r"[^a-zA-Z0-9._-]")


async def validate_and_read_resume(upload: UploadFile) -> Tuple[bytes, str, str]:
    """Validate resume extension, MIME type, and size, then return (bytes, filename, extension)."""
    settings = get_settings()
    filename = Path(upload.filename or "").name
    ext = Path(filename).suffix.lower()

    if ext not in ALLOWED_RESUME_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF and DOCX resume files are supported.",
        )

    content_type = (upload.content_type or "").lower()
    if content_type and content_type not in ALLOWED_RESUME_CONTENT_TYPES[ext]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File content type does not match a valid PDF or DOCX resume.",
        )

    content = await upload.read()
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded resume file is empty.",
        )

    if len(content) > settings.max_resume_size_bytes:
        max_mb = settings.max_resume_size_bytes // (1024 * 1024)
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Resume file must be smaller than {max_mb} MB.",
        )

    normalized_content_type = (
        "application/pdf"
        if ext == ".pdf"
        else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
    return content, filename, normalized_content_type


def build_safe_download_filename(candidate_name: str, original_filename: str, default_ext: str = "pdf") -> str:
    """Prevent header injection and path traversal in Content-Disposition filenames."""
    safe_name = _SAFE_FILENAME_RE.sub("_", (candidate_name or "candidate").strip().replace(" ", "_"))
    safe_name = safe_name.strip("._") or "candidate"

    ext = Path(original_filename or "").suffix.lower().lstrip(".")
    if ext not in {"pdf", "docx", "txt"}:
        ext = default_ext

    return f"{safe_name}_resume.{ext}"
