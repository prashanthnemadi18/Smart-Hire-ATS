"""Public and HR job management routes."""

from datetime import datetime, timezone
import re
from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.database import get_database
from app.schemas.job import JobCreate, JobResponse, JobStatus, JobStatusUpdate, JobUpdate
from app.security import require_role
from app.services.jobs_service import get_application_counts

router = APIRouter(prefix="/jobs", tags=["Jobs"])
hr_only = require_role("hr")


@router.get("", response_model=List[JobResponse])
async def list_jobs(
    job_status: Optional[JobStatus] = Query(default="active", alias="status"),
    search: Optional[str] = Query(default=None, max_length=100),
    job_type: Optional[str] = Query(default=None, max_length=50),
):
    db = get_database()
    query = {}
    if job_status:
        query["status"] = job_status
    if job_type:
        query["job_type"] = job_type
    if search and search.strip():
        escaped = re.escape(search.strip())
        query["$or"] = [
            {"title": {"$regex": escaped, "$options": "i"}},
            {"company": {"$regex": escaped, "$options": "i"}},
            {"location": {"$regex": escaped, "$options": "i"}},
            {"description": {"$regex": escaped, "$options": "i"}},
            {"skills_required": {"$regex": escaped, "$options": "i"}},
        ]

    jobs = await db.jobs.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    counts = await get_application_counts(db, [job["id"] for job in jobs])

    return [
        JobResponse(**job, applications_count=counts.get(job["id"], 0))
        for job in jobs
    ]


@router.get("/{job_id}", response_model=JobResponse)
async def get_job(job_id: str):
    db = get_database()
    job = await db.jobs.find_one({"id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

    count = await db.applications.count_documents({"job_id": job_id})
    return JobResponse(**job, applications_count=count)


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job(job_data: JobCreate, current_user: dict = Depends(hr_only)):
    db = get_database()
    job_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()

    job_doc = {
        "id": job_id,
        "title": job_data.title,
        "company": job_data.company,
        "description": job_data.description,
        "skills_required": job_data.skills_required,
        "experience_min": job_data.experience_min,
        "experience_max": job_data.experience_max,
        "education_required": job_data.education_required,
        "location": job_data.location,
        "salary_range": job_data.salary_range,
        "job_type": job_data.job_type,
        "hr_id": current_user["id"],
        "hr_name": current_user["name"],
        "created_at": now,
        "status": "active",
    }

    await db.jobs.insert_one(job_doc)
    return JobResponse(**job_doc, applications_count=0)


@router.put("/{job_id}", response_model=JobResponse)
async def update_job(
    job_id: str,
    job_data: JobUpdate,
    current_user: dict = Depends(hr_only),
):
    db = get_database()
    job = await db.jobs.find_one({"id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    if job.get("hr_id") != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only edit jobs that you created.",
        )

    updates = job_data.model_dump(exclude_none=True)
    new_min = updates.get("experience_min", job.get("experience_min", 0))
    new_max = updates.get("experience_max", job.get("experience_max", 10))
    if new_max < new_min:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum experience must be greater than or equal to minimum experience.",
        )

    if updates:
        await db.jobs.update_one({"id": job_id}, {"$set": updates})
        job.update(updates)

    count = await db.applications.count_documents({"job_id": job_id})
    return JobResponse(**job, applications_count=count)


@router.put("/{job_id}/status")
async def update_job_status(
    job_id: str,
    payload: JobStatusUpdate,
    current_user: dict = Depends(hr_only),
):
    db = get_database()
    job = await db.jobs.find_one({"id": job_id}, {"_id": 0, "hr_id": 1})
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    if job.get("hr_id") != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update jobs that you created.",
        )

    await db.jobs.update_one({"id": job_id}, {"$set": {"status": payload.status}})
    return {"message": "Job status updated successfully.", "status": payload.status}


@router.delete("/{job_id}")
async def delete_job(job_id: str, current_user: dict = Depends(hr_only)):
    db = get_database()
    job = await db.jobs.find_one({"id": job_id}, {"_id": 0, "hr_id": 1})
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    if job.get("hr_id") != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete jobs that you created.",
        )

    await db.applications.delete_many({"job_id": job_id})
    await db.jobs.delete_one({"id": job_id})
    return {"message": "Job deleted successfully."}
