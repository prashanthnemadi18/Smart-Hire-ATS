"""Candidate profile, applications, and analytics routes."""

from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from app.database import get_database
from app.schemas.application import ApplicationResponse
from app.schemas.candidate import CandidateProfileResponse, CandidateProfileUpdate
from app.security import require_role
from app.services.file_validation import validate_and_read_resume
from app.services.jobs_service import serialize_application
from app.services.matching import extract_resume_text

router = APIRouter(prefix="/candidate", tags=["Candidate"])
candidate_only = require_role("candidate")


@router.get("/profile", response_model=CandidateProfileResponse)
async def get_candidate_profile(current_user: dict = Depends(candidate_only)):
    profile = current_user.get("profile", {})
    return CandidateProfileResponse(
        skills=profile.get("skills", []),
        cgpa=profile.get("cgpa"),
        education=profile.get("education"),
        experience_years=profile.get("experience_years") or 0,
        has_resume=bool(profile.get("resume_text") or profile.get("resume_filename")),
        resume_filename=profile.get("resume_filename"),
    )


@router.put("/profile", response_model=CandidateProfileResponse)
async def update_candidate_profile(
    profile_data: CandidateProfileUpdate,
    current_user: dict = Depends(candidate_only),
):
    db = get_database()
    update_fields = {}
    if profile_data.skills is not None:
        update_fields["profile.skills"] = profile_data.skills
    if profile_data.cgpa is not None:
        update_fields["profile.cgpa"] = profile_data.cgpa
    if profile_data.education is not None:
        update_fields["profile.education"] = profile_data.education
    if profile_data.experience_years is not None:
        update_fields["profile.experience_years"] = profile_data.experience_years

    if update_fields:
        await db.users.update_one({"id": current_user["id"]}, {"$set": update_fields})

    updated = await db.users.find_one(
        {"id": current_user["id"]},
        {
            "_id": 0,
            "profile.skills": 1,
            "profile.cgpa": 1,
            "profile.education": 1,
            "profile.experience_years": 1,
            "profile.resume_text": 1,
            "profile.resume_filename": 1,
        },
    )
    profile = (updated or {}).get("profile", {})
    return CandidateProfileResponse(
        skills=profile.get("skills", []),
        cgpa=profile.get("cgpa"),
        education=profile.get("education"),
        experience_years=profile.get("experience_years") or 0,
        has_resume=bool(profile.get("resume_text") or profile.get("resume_filename")),
        resume_filename=profile.get("resume_filename"),
    )


@router.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    current_user: dict = Depends(candidate_only),
):
    content, filename, content_type = await validate_and_read_resume(file)
    resume_text = extract_resume_text(content, content_type)
    if not resume_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not extract readable text from this resume file.",
        )

    db = get_database()
    await db.users.update_one(
        {"id": current_user["id"]},
        {
            "$set": {
                "profile.resume_text": resume_text,
                "profile.resume_file_data": content,
                "profile.resume_filename": filename,
                "profile.resume_content_type": content_type,
            }
        },
    )
    return {
        "message": "Resume uploaded successfully.",
        "filename": filename,
        "text_length": len(resume_text),
    }


@router.get("/applications", response_model=List[ApplicationResponse])
async def get_my_applications(current_user: dict = Depends(candidate_only)):
    db = get_database()
    applications = await db.applications.find(
        {"candidate_id": current_user["id"]},
        {"_id": 0, "resume_file_data": 0, "resume_text": 0},
    ).sort("applied_at", -1).to_list(100)

    return [ApplicationResponse(**serialize_application(app)) for app in applications]


@router.get("/analytics")
async def get_candidate_analytics(current_user: dict = Depends(candidate_only)):
    db = get_database()
    pipeline = [
        {"$match": {"candidate_id": current_user["id"]}},
        {
            "$group": {
                "_id": None,
                "total_applications": {"$sum": 1},
                "pending": {"$sum": {"$cond": [{"$eq": ["$status", "pending"]}, 1, 0]}},
                "reviewed": {"$sum": {"$cond": [{"$eq": ["$status", "reviewed"]}, 1, 0]}},
                "shortlisted": {"$sum": {"$cond": [{"$eq": ["$status", "shortlisted"]}, 1, 0]}},
                "rejected": {"$sum": {"$cond": [{"$eq": ["$status", "rejected"]}, 1, 0]}},
                "average_match_score": {"$avg": "$match_score"},
            }
        },
    ]
    rows = await db.applications.aggregate(pipeline).to_list(1)
    if not rows:
        return {
            "total_applications": 0,
            "pending": 0,
            "reviewed": 0,
            "shortlisted": 0,
            "rejected": 0,
            "average_match_score": 0.0,
        }

    summary = rows[0]
    return {
        "total_applications": summary["total_applications"],
        "pending": summary["pending"],
        "reviewed": summary["reviewed"],
        "shortlisted": summary["shortlisted"],
        "rejected": summary["rejected"],
        "average_match_score": round(float(summary.get("average_match_score") or 0.0), 1),
    }
