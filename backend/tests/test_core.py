"""Unit tests for SmartHire ATS core logic (no live database required)."""

import sys
from pathlib import Path

import pytest
from pydantic import ValidationError

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.schemas.auth import UserRegister
from app.schemas.candidate import CandidateProfileUpdate
from app.schemas.job import JobCreate
from app.security import hash_password, verify_password
from app.services.file_validation import build_safe_download_filename
from app.services.matching import calculate_match_score


def test_password_hash_and_verify():
    hashed = hash_password("StrongPass123")
    assert hashed != "StrongPass123"
    assert verify_password("StrongPass123", hashed) is True
    assert verify_password("WrongPass123", hashed) is False


def test_user_register_normalizes_email_and_validates_password():
    user = UserRegister(
        name="  Prashanth Nemadi  ",
        email="  User@Example.COM ",
        password="Password123",
        role="candidate",
    )
    assert user.name == "Prashanth Nemadi"
    assert user.email == "user@example.com"

    with pytest.raises(ValidationError):
        UserRegister(
            name="Test",
            email="test@example.com",
            password="short",
            role="candidate",
        )

    with pytest.raises(ValidationError):
        UserRegister(
            name="Test",
            email="test@example.com",
            password="Password123",
            role="admin",
        )


def test_job_create_validates_experience_and_deduplicates_skills():
    job = JobCreate(
        title="Backend Engineer",
        description="Build scalable REST APIs with FastAPI and MongoDB.",
        skills_required=["Python", "python", "FastAPI", " "],
        experience_min=1,
        experience_max=3,
    )
    assert job.skills_required == ["Python", "FastAPI"]

    with pytest.raises(ValidationError):
        JobCreate(
            title="Invalid Experience Job",
            description="Description long enough to pass validation.",
            skills_required=["Python"],
            experience_min=5,
            experience_max=2,
        )


def test_candidate_profile_validation_bounds():
    profile = CandidateProfileUpdate(
        skills=["React", "react", "Node.js"],
        cgpa=8.5,
        experience_years=1,
    )
    assert profile.skills == ["React", "Node.js"]

    with pytest.raises(ValidationError):
        CandidateProfileUpdate(cgpa=12.0)


def test_match_score_word_boundary_and_range():
    score, matched = calculate_match_score(
        resume_text="Experienced developer working with React, Python, and FastAPI.",
        job_description="Looking for a developer skilled in React, Python, and C.",
        job_skills=["React", "Python", "C"],
        candidate_skills=["FastAPI"],
    )
    assert 0.0 <= score <= 100.0
    assert "React" in matched
    assert "Python" in matched
    assert "C" not in matched


def test_safe_download_filename_sanitizes_header_characters():
    safe = build_safe_download_filename('Jane "Doe"\r\n../../evil', "my.resume.pdf")
    assert '"' not in safe
    assert "\r" not in safe
    assert "\n" not in safe
    assert "/" not in safe
    assert safe.endswith(".pdf")
