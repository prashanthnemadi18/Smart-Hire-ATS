"""Candidate job application submission route."""

from datetime import datetime, timezone
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pymongo.errors import DuplicateKeyError

from app.database import get_database
from app.schemas.application import ApplicationResponse
from app.security import require_role
from app.services.file_validation import validate_and_read_resume
from app.services.jobs_service import serialize_application
from app.services.matching import calculate_match_score, extract_resume_text

router = APIRouter(prefix="/applications", tags=["Applications"])
candidate_only = require_role("candidate")


@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def apply_for_job(
    job_id: str = Form(...),
    cover_letter: Optional[str] = Form(default=None),
    resume: Optional[UploadFile] = File(default=None),
    current_user: dict = Depends(candidate_only),
):
    db = get_database()
    job = await db.jobs.find_one({"id": job_id, "status": "active"}, {"_id": 0})
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or no longer accepting applications.",
        )

    existing = await db.applications.find_one(
        {"job_id": job_id, "candidate_id": current_user["id"]},
        {"_id": 1},
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already applied for this position.",
        )

    # Fetch stored resume binary only when falling back to the candidate profile resume.
    profile = current_user.get("profile", {})
    candidate_skills = profile.get("skills", [])
    resume_text = ""
    resume_file_data = None
    resume_filename = None
    resume_content_type = None

    if resume is not None:
        resume_file_data, resume_filename, resume_content_type = await validate_and_read_resume(resume)
        resume_text = extract_resume_text(resume_file_data, resume_content_type)
        if not resume_text:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Could not extract readable text from the uploaded resume.",
            )
    else:
        stored_user = await db.users.find_one(
            {"id": current_user["id"]},
            {"_id": 0, "profile": 1},
        )
        stored_profile = (stored_user or {}).get("profile", {})
        resume_text = stored_profile.get("resume_text") or ""
        resume_file_data = stored_profile.get("resume_file_data")
        resume_filename = stored_profile.get("resume_filename")
        resume_content_type = stored_profile.get("resume_content_type")

    match_score, skills_match = calculate_match_score(
        resume_text=resume_text,
        job_description=job["description"],
        job_skills=job["skills_required"],
        candidate_skills=candidate_skills,
    )

    cleaned_cover_letter = cover_letter.strip()[:5000] if cover_letter else None
    app_doc = {
        "id": str(uuid.uuid4()),
        "job_id": job_id,
        "job_title": job["title"],
        "company": job.get("company"),
        "candidate_id": current_user["id"],
        "candidate_name": current_user["name"],
        "candidate_email": current_user["email"],
        "cover_letter": cleaned_cover_letter or None,
        "resume_text": resume_text,
        "resume_file_data": resume_file_data,
        "resume_filename": resume_filename,
        "resume_content_type": resume_content_type,
        "has_resume": bool(resume_file_data or resume_text),
        "match_score": match_score,
        "skills_match": skills_match,
        "status": "pending",
        "applied_at": datetime.now(timezone.utc).isoformat(),
        "skills": candidate_skills,
        "cgpa": profile.get("cgpa"),
        "education": profile.get("education"),
        "experience_years": profile.get("experience_years") or 0,
    }

    try:
        await db.applications.insert_one(app_doc)
    except DuplicateKeyError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already applied for this position.",
        ) from exc

    return ApplicationResponse(**serialize_application(app_doc))
