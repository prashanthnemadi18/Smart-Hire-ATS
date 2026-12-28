"""Job posting schemas."""

from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

JobStatus = Literal["active", "closed", "draft"]
JobType = Literal["Full-time", "Part-time", "Contract", "Internship", "Remote"]


def _clean_skills_list(values: List[str]) -> List[str]:
    seen = set()
    cleaned: List[str] = []
    for raw in values:
        skill = raw.strip()
        if skill and skill.lower() not in seen:
            seen.add(skill.lower())
            cleaned.append(skill)
    return cleaned


class JobCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    company: Optional[str] = Field(default=None, max_length=120)
    description: str = Field(..., min_length=10, max_length=10000)
    skills_required: List[str] = Field(..., min_length=1, max_length=40)
    experience_min: int = Field(default=0, ge=0, le=50)
    experience_max: int = Field(default=10, ge=0, le=50)
    education_required: Optional[str] = Field(default=None, max_length=200)
    location: Optional[str] = Field(default=None, max_length=150)
    salary_range: Optional[str] = Field(default=None, max_length=100)
    job_type: Optional[JobType] = "Full-time"

    @field_validator("title", "description")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("company", "education_required", "location", "salary_range")
    @classmethod
    def strip_optional_text(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @field_validator("skills_required")
    @classmethod
    def validate_skills(cls, value: List[str]) -> List[str]:
        cleaned = _clean_skills_list(value)
        if not cleaned:
            raise ValueError("Provide at least one required skill.")
        return cleaned

    @model_validator(mode="after")
    def check_experience_bounds(self) -> "JobCreate":
        if self.experience_max < self.experience_min:
            raise ValueError("Maximum experience must be greater than or equal to minimum experience.")
        return self


class JobUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=150)
    company: Optional[str] = Field(default=None, max_length=120)
    description: Optional[str] = Field(default=None, min_length=10, max_length=10000)
    skills_required: Optional[List[str]] = Field(default=None, min_length=1, max_length=40)
    experience_min: Optional[int] = Field(default=None, ge=0, le=50)
    experience_max: Optional[int] = Field(default=None, ge=0, le=50)
    education_required: Optional[str] = Field(default=None, max_length=200)
    location: Optional[str] = Field(default=None, max_length=150)
    salary_range: Optional[str] = Field(default=None, max_length=100)
    job_type: Optional[JobType] = None

    @field_validator("title", "description", "company", "education_required", "location", "salary_range")
    @classmethod
    def strip_optional_fields(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @field_validator("skills_required")
    @classmethod
    def validate_skills(cls, value: Optional[List[str]]) -> Optional[List[str]]:
        if value is None:
            return None
        cleaned = _clean_skills_list(value)
        if not cleaned:
            raise ValueError("Provide at least one required skill.")
        return cleaned


class JobStatusUpdate(BaseModel):
    status: JobStatus


class JobResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    title: str
    company: Optional[str] = None
    description: str
    skills_required: List[str]
    experience_min: int
    experience_max: int
    education_required: Optional[str] = None
    location: Optional[str] = None
    salary_range: Optional[str] = None
    job_type: Optional[str] = None
    hr_id: str
    hr_name: str
    created_at: str
    status: JobStatus
    applications_count: int = 0
