"""Job application schemas."""

from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict

ApplicationStatus = Literal["pending", "reviewed", "shortlisted", "rejected"]


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus


class ApplicationResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    job_id: str
    job_title: str
    company: Optional[str] = None
    candidate_id: str
    candidate_name: str
    candidate_email: str
    cover_letter: Optional[str] = None
    match_score: float
    skills_match: List[str] = []
    status: ApplicationStatus
    applied_at: str
    skills: List[str] = []
    cgpa: Optional[float] = None
    education: Optional[str] = None
    experience_years: int = 0
    has_resume: bool = False
    resume_filename: Optional[str] = None
