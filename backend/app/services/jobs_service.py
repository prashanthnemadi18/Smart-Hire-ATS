"""Shared database query helpers for jobs and applications."""

from typing import Dict, List

from motor.motor_asyncio import AsyncIOMotorDatabase


async def get_application_counts(db: AsyncIOMotorDatabase, job_ids: List[str]) -> Dict[str, int]:
    """Fetch application counts for multiple jobs in a single aggregation query."""
    if not job_ids:
        return {}

    pipeline = [
        {"$match": {"job_id": {"$in": job_ids}}},
        {"$group": {"_id": "$job_id", "count": {"$sum": 1}}},
    ]
    results = await db.applications.aggregate(pipeline).to_list(length=len(job_ids))
    return {item["_id"]: item["count"] for item in results}


def serialize_application(doc: dict) -> dict:
    """Map stored application document to API response shape without raw file bytes."""
    return {
        "id": doc["id"],
        "job_id": doc["job_id"],
        "job_title": doc["job_title"],
        "company": doc.get("company"),
        "candidate_id": doc["candidate_id"],
        "candidate_name": doc["candidate_name"],
        "candidate_email": doc["candidate_email"],
        "cover_letter": doc.get("cover_letter"),
        "match_score": doc.get("match_score", 0.0),
        "skills_match": doc.get("skills_match", []),
        "status": doc.get("status", "pending"),
        "applied_at": doc["applied_at"],
        "skills": doc.get("skills", []),
        "cgpa": doc.get("cgpa"),
        "education": doc.get("education"),
        "experience_years": doc.get("experience_years") or 0,
        "has_resume": bool(doc.get("has_resume") or doc.get("resume_filename") or doc.get("resume_text")),
        "resume_filename": doc.get("resume_filename"),
    }
