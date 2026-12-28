"""HR management routes scoped strictly to the authenticated recruiter's jobs."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response

from app.database import get_database
from app.schemas.application import ApplicationResponse, ApplicationStatusUpdate
from app.schemas.job import JobResponse
from app.security import require_role
from app.services.file_validation import build_safe_download_filename
from app.services.jobs_service import get_application_counts, serialize_application

router = APIRouter(prefix="/hr", tags=["HR"])
hr_only = require_role("hr")


@router.get("/jobs", response_model=List[JobResponse])
async def get_hr_jobs(current_user: dict = Depends(hr_only)):
    db = get_database()
    jobs = await db.jobs.find(
        {"hr_id": current_user["id"]},
        {"_id": 0},
    ).sort("created_at", -1).to_list(100)

    counts = await get_application_counts(db, [job["id"] for job in jobs])
    return [
        JobResponse(**job, applications_count=counts.get(job["id"], 0))
        for job in jobs
    ]


@router.get("/applications/{job_id}", response_model=List[ApplicationResponse])
async def get_job_applications(job_id: str, current_user: dict = Depends(hr_only)):
    db = get_database()
    job = await db.jobs.find_one({"id": job_id}, {"_id": 0, "hr_id": 1})
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    if job.get("hr_id") != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view applications for jobs you created.",
        )

    applications = await db.applications.find(
        {"job_id": job_id},
        {"_id": 0, "resume_file_data": 0, "resume_text": 0},
    ).sort("match_score", -1).to_list(100)

    return [ApplicationResponse(**serialize_application(app)) for app in applications]


@router.put("/applications/{application_id}/status")
async def update_application_status(
    application_id: str,
    payload: ApplicationStatusUpdate,
    current_user: dict = Depends(hr_only),
):
    db = get_database()
    application = await db.applications.find_one(
        {"id": application_id},
        {"_id": 0, "job_id": 1},
    )
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")

    job = await db.jobs.find_one({"id": application["job_id"]}, {"_id": 0, "hr_id": 1})
    if not job or job.get("hr_id") != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update applications for jobs you created.",
        )

    await db.applications.update_one(
        {"id": application_id},
        {"$set": {"status": payload.status}},
    )
    return {"message": "Application status updated successfully.", "status": payload.status}


@router.get("/download-resume/{candidate_id}")
async def download_resume(
    candidate_id: str,
    job_id: str,
    current_user: dict = Depends(hr_only),
):
    db = get_database()
    job = await db.jobs.find_one({"id": job_id}, {"_id": 0, "hr_id": 1})
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    if job.get("hr_id") != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only download resumes for jobs you created.",
        )

    application = await db.applications.find_one(
        {"candidate_id": candidate_id, "job_id": job_id},
        {"_id": 0},
    )
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found.")

    resume_file_data = application.get("resume_file_data")
    resume_filename = application.get("resume_filename") or "resume.pdf"
    resume_content_type = application.get("resume_content_type") or "application/pdf"
    candidate_name = application.get("candidate_name", "candidate")

    if not resume_file_data:
        resume_text = application.get("resume_text") or ""
        if not resume_text:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No resume attached to this application.",
            )
        safe_txt = build_safe_download_filename(candidate_name, "resume.txt", default_ext="txt")
        return Response(
            content=resume_text,
            media_type="text/plain; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{safe_txt}"'},
        )

    safe_filename = build_safe_download_filename(candidate_name, resume_filename)
    return Response(
        content=resume_file_data,
        media_type=resume_content_type,
        headers={"Content-Disposition": f'attachment; filename="{safe_filename}"'},
    )


@router.get("/analytics")
async def get_hr_analytics(current_user: dict = Depends(hr_only)):
    db = get_database()
    hr_jobs = await db.jobs.find(
        {"hr_id": current_user["id"]},
        {"_id": 0, "id": 1, "status": 1},
    ).to_list(1000)

    total_jobs = len(hr_jobs)
    active_jobs = sum(1 for job in hr_jobs if job.get("status") == "active")
    job_ids = [job["id"] for job in hr_jobs]

    if not job_ids:
        return {
            "total_jobs": 0,
            "active_jobs": 0,
            "total_applications": 0,
            "pending": 0,
            "reviewed": 0,
            "shortlisted": 0,
            "rejected": 0,
        }

    pipeline = [
        {"$match": {"job_id": {"$in": job_ids}}},
        {
            "$group": {
                "_id": None,
                "total_applications": {"$sum": 1},
                "pending": {"$sum": {"$cond": [{"$eq": ["$status", "pending"]}, 1, 0]}},
                "reviewed": {"$sum": {"$cond": [{"$eq": ["$status", "reviewed"]}, 1, 0]}},
                "shortlisted": {"$sum": {"$cond": [{"$eq": ["$status", "shortlisted"]}, 1, 0]}},
                "rejected": {"$sum": {"$cond": [{"$eq": ["$status", "rejected"]}, 1, 0]}},
            }
        },
    ]
    rows = await db.applications.aggregate(pipeline).to_list(1)
    summary = rows[0] if rows else {}

    return {
        "total_jobs": total_jobs,
        "active_jobs": active_jobs,
        "total_applications": summary.get("total_applications", 0),
        "pending": summary.get("pending", 0),
        "reviewed": summary.get("reviewed", 0),
        "shortlisted": summary.get("shortlisted", 0),
        "rejected": summary.get("rejected", 0),
    }
