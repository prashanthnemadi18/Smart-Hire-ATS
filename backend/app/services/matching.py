"""Resume text extraction and TF-IDF candidate-job matching."""

import io
import re
from typing import List, Tuple

import docx
import PyPDF2
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

TEXT_SIMILARITY_WEIGHT = 0.7
SKILLS_MATCH_WEIGHT = 0.3


def preprocess_text(text: str) -> str:
    if not text:
        return ""
    cleaned = re.sub(r"[^a-zA-Z0-9+#.\s]", " ", text.lower())
    return " ".join(cleaned.split())


def extract_text_from_pdf(file_content: bytes) -> str:
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        parts = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(parts).strip()
    except Exception:
        return ""


def extract_text_from_docx(file_content: bytes) -> str:
    try:
        document = docx.Document(io.BytesIO(file_content))
        return "\n".join(paragraph.text for paragraph in document.paragraphs).strip()
    except Exception:
        return ""


def extract_resume_text(file_content: bytes, content_type: str) -> str:
    if content_type == "application/pdf":
        return extract_text_from_pdf(file_content)
    if content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        return extract_text_from_docx(file_content)
    return ""


def _skill_present(skill_lower: str, resume_tokens: str, candidate_skills_lower: set) -> bool:
    if skill_lower in candidate_skills_lower:
        return True
    # Use word-boundary matching so short skills like "C" or "R" do not match substrings.
    pattern = r"(?<![a-z0-9])" + re.escape(skill_lower) + r"(?![a-z0-9])"
    return bool(re.search(pattern, resume_tokens))


def calculate_match_score(
    resume_text: str,
    job_description: str,
    job_skills: List[str],
    candidate_skills: List[str],
) -> Tuple[float, List[str]]:
    """Return (score 0-100, matched_skills) using 70% TF-IDF cosine similarity and 30% skill overlap."""
    processed_resume = preprocess_text(resume_text)
    processed_job = preprocess_text(f"{job_description} {' '.join(job_skills)}")
    candidate_skills_lower = {skill.strip().lower() for skill in candidate_skills if skill.strip()}

    matched_skills = [
        skill
        for skill in job_skills
        if _skill_present(skill.strip().lower(), processed_resume, candidate_skills_lower)
    ]
    skills_ratio = len(matched_skills) / max(len(job_skills), 1)

    if not processed_resume or not processed_job:
        return round(skills_ratio * SKILLS_MATCH_WEIGHT * 100, 1), matched_skills

    try:
        vectorizer = TfidfVectorizer(stop_words="english", max_features=1000)
        tfidf_matrix = vectorizer.fit_transform([processed_resume, processed_job])
        similarity = float(cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0])
    except ValueError:
        similarity = 0.0

    weighted_score = (similarity * TEXT_SIMILARITY_WEIGHT + skills_ratio * SKILLS_MATCH_WEIGHT) * 100
    return round(min(max(weighted_score, 0.0), 100.0), 1), matched_skills
