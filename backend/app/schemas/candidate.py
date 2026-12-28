"""Candidate profile schemas."""

from typing import List, Optional

from pydantic import BaseModel, Field, field_validator


class CandidateProfileResponse(BaseModel):
    skills: List[str] = []
    cgpa: Optional[float] = None
    education: Optional[str] = None
    experience_years: int = 0
    has_resume: bool = False
    resume_filename: Optional[str] = None


class CandidateProfileUpdate(BaseModel):
    skills: Optional[List[str]] = None
    cgpa: Optional[float] = Field(default=None, ge=0.0, le=10.0)
    education: Optional[str] = Field(default=None, max_length=200)
    experience_years: Optional[int] = Field(default=None, ge=0, le=60)

    @field_validator("skills")
    @classmethod
    def clean_skills(cls, value: Optional[List[str]]) -> Optional[List[str]]:
        if value is None:
            return None
        seen = set()
        cleaned: List[str] = []
        for skill in value:
            item = skill.strip()
            if item and item.lower() not in seen:
                seen.add(item.lower())
                cleaned.append(item)
        return cleaned[:50]

    @field_validator("education")
    @classmethod
    def clean_education(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None
