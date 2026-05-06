from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, status
from fastapi.responses import Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from contextlib import asynccontextmanager
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import io

# NLP imports
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re
import PyPDF2
import docx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'smart-hire-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Lifespan context manager for startup/shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting up SmartHire ATS API...")
    yield
    # Shutdown
    logger.info("Shutting down SmartHire ATS API...")
    client.close()

# Create the main app
app = FastAPI(title="SmartHire ATS API", lifespan=lifespan)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============== MODELS ==============

class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: str  # 'candidate' or 'hr'

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    role: str
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class CandidateProfile(BaseModel):
    skills: List[str] = []
    cgpa: Optional[float] = None
    education: Optional[str] = None
    experience_years: Optional[int] = 0
    resume_text: Optional[str] = None

class CandidateProfileUpdate(BaseModel):
    skills: Optional[List[str]] = None
    cgpa: Optional[float] = None
    education: Optional[str] = None
    experience_years: Optional[int] = None

class JobCreate(BaseModel):
    title: str
    description: str
    skills_required: List[str]
    experience_min: int = 0
    experience_max: int = 10
    education_required: Optional[str] = None
    location: Optional[str] = None
    salary_range: Optional[str] = None

class JobResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    skills_required: List[str]
    experience_min: int
    experience_max: int
    education_required: Optional[str]
    location: Optional[str]
    salary_range: Optional[str]
    hr_id: str
    hr_name: str
    created_at: str
    status: str  # 'active', 'closed'
    applications_count: int = 0

class ApplicationCreate(BaseModel):
    job_id: str
    cover_letter: Optional[str] = None

class ApplicationResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    job_id: str
    job_title: str
    candidate_id: str
    candidate_name: str
    candidate_email: str
    cover_letter: Optional[str]
    resume_text: Optional[str]
    match_score: float
    skills_match: List[str]
    status: str  # 'pending', 'reviewed', 'shortlisted', 'rejected'
    applied_at: str
    skills: List[str] = []
    cgpa: Optional[float] = None
    education: Optional[str] = None
    experience_years: Optional[int] = 0

# ============== HELPER FUNCTIONS ==============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def preprocess_text(text: str) -> str:
    """Clean and preprocess text for NLP"""
    if not text:
        return ""
    # Convert to lowercase
    text = text.lower()
    # Remove special characters but keep spaces
    text = re.sub(r'[^a-zA-Z0-9\s]', ' ', text)
    # Remove extra whitespace
    text = ' '.join(text.split())
    return text

def extract_text_from_pdf(file_content: bytes) -> str:
    """Extract text from PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() or ""
        return text
    except Exception as e:
        logger.error(f"Error extracting PDF text: {e}")
        return ""

def extract_text_from_docx(file_content: bytes) -> str:
    """Extract text from DOCX file"""
    try:
        doc = docx.Document(io.BytesIO(file_content))
        text = ""
        for para in doc.paragraphs:
            text += para.text + "\n"
        return text
    except Exception as e:
        logger.error(f"Error extracting DOCX text: {e}")
        return ""

async def extract_text_from_file(file: UploadFile) -> str:
    """Extract text from uploaded file (PDF or DOCX)"""
    try:
        content = await file.read()
        filename = file.filename.lower()
        
        if filename.endswith('.pdf'):
            return extract_text_from_pdf(content)
        elif filename.endswith('.docx'):
            return extract_text_from_docx(content)
        else:
            logger.warning(f"Unsupported file type: {filename}")
            return ""
    except Exception as e:
        logger.error(f"Error reading uploaded file: {e}")
        return ""

def calculate_match_score(resume_text: str, job_description: str, job_skills: List[str], candidate_skills: List[str]) -> tuple:
    """Calculate match score using TF-IDF and Cosine Similarity"""
    # Preprocess texts
    processed_resume = preprocess_text(resume_text)
    processed_job = preprocess_text(job_description + " " + " ".join(job_skills))
    
    if not processed_resume or not processed_job:
        return 0.0, []
    
    # TF-IDF Vectorization
    try:
        vectorizer = TfidfVectorizer(stop_words='english', max_features=1000)
        tfidf_matrix = vectorizer.fit_transform([processed_resume, processed_job])
        
        # Calculate cosine similarity
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
        
        # Calculate skills match
        resume_lower = processed_resume.lower()
        candidate_skills_lower = [s.lower() for s in candidate_skills]
        job_skills_lower = [s.lower() for s in job_skills]
        
        matched_skills = []
        for skill in job_skills_lower:
            if skill in resume_lower or skill in candidate_skills_lower:
                matched_skills.append(skill)
        
        # Boost score based on skills match
        skills_bonus = len(matched_skills) / max(len(job_skills), 1) * 0.3
        
        final_score = min((similarity * 0.7 + skills_bonus) * 100, 100)
        
        return round(final_score, 1), matched_skills
    except Exception as e:
        logger.error(f"Error calculating match score: {e}")
        return 0.0, []

# ============== AUTH ENDPOINTS ==============

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Validate role
    if user_data.role not in ['candidate', 'hr']:
        raise HTTPException(status_code=400, detail="Role must be 'candidate' or 'hr'")
    
    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "role": user_data.role,
        "password_hash": hash_password(user_data.password),
        "created_at": now
    }
    
    # Add candidate profile if candidate
    if user_data.role == 'candidate':
        user_doc["profile"] = {
            "skills": [],
            "cgpa": None,
            "education": None,
            "experience_years": 0,
            "resume_text": None
        }
    
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id, user_data.role)
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user_id,
            email=user_data.email,
            name=user_data.name,
            role=user_data.role,
            created_at=now
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["role"])
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            role=user["role"],
            created_at=user["created_at"]
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        name=current_user["name"],
        role=current_user["role"],
        created_at=current_user["created_at"]
    )

# ============== CANDIDATE PROFILE ENDPOINTS ==============

@api_router.get("/candidate/profile")
async def get_candidate_profile(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "candidate":
        raise HTTPException(status_code=403, detail="Only candidates can access this")
    
    profile = current_user.get("profile", {})
    return {
        "skills": profile.get("skills", []),
        "cgpa": profile.get("cgpa"),
        "education": profile.get("education"),
        "experience_years": profile.get("experience_years", 0),
        "has_resume": bool(profile.get("resume_text"))
    }

@api_router.put("/candidate/profile")
async def update_candidate_profile(
    profile_data: CandidateProfileUpdate,
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "candidate":
        raise HTTPException(status_code=403, detail="Only candidates can access this")
    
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
    
    return {"message": "Profile updated successfully"}

@api_router.post("/candidate/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "candidate":
        raise HTTPException(status_code=403, detail="Only candidates can upload resumes")
    
    # Validate file type
    allowed_types = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are allowed")
    
    content = await file.read()
    
    # Extract text based on file type
    if file.content_type == 'application/pdf':
        resume_text = extract_text_from_pdf(content)
    else:
        resume_text = extract_text_from_docx(content)
    
    if not resume_text:
        raise HTTPException(status_code=400, detail="Could not extract text from file")
    
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$set": {
            "profile.resume_text": resume_text,
            "profile.resume_file_data": content,
            "profile.resume_filename": file.filename,
            "profile.resume_content_type": file.content_type
        }}
    )
    
    return {"message": "Resume uploaded successfully", "text_length": len(resume_text)}

# ============== JOB ENDPOINTS ==============

@api_router.post("/jobs", response_model=JobResponse)
async def create_job(job_data: JobCreate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "hr":
        raise HTTPException(status_code=403, detail="Only HR can create jobs")
    
    job_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    job_doc = {
        "id": job_id,
        "title": job_data.title,
        "description": job_data.description,
        "skills_required": job_data.skills_required,
        "experience_min": job_data.experience_min,
        "experience_max": job_data.experience_max,
        "education_required": job_data.education_required,
        "location": job_data.location,
        "salary_range": job_data.salary_range,
        "hr_id": current_user["id"],
        "hr_name": current_user["name"],
        "created_at": now,
        "status": "active"
    }
    
    await db.jobs.insert_one(job_doc)
    
    return JobResponse(**job_doc, applications_count=0)

@api_router.get("/jobs", response_model=List[JobResponse])
async def get_jobs(status: Optional[str] = "active"):
    query = {}
    if status:
        query["status"] = status
    
    jobs = await db.jobs.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    # Get application counts
    for job in jobs:
        count = await db.applications.count_documents({"job_id": job["id"]})
        job["applications_count"] = count
    
    return [JobResponse(**job) for job in jobs]

@api_router.get("/jobs/{job_id}", response_model=JobResponse)
async def get_job(job_id: str):
    job = await db.jobs.find_one({"id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    count = await db.applications.count_documents({"job_id": job_id})
    job["applications_count"] = count
    
    return JobResponse(**job)

@api_router.get("/hr/jobs", response_model=List[JobResponse])
async def get_hr_jobs(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "hr":
        raise HTTPException(status_code=403, detail="Only HR can access this")
    
    # Show all jobs regardless of who created them
    jobs = await db.jobs.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for job in jobs:
        count = await db.applications.count_documents({"job_id": job["id"]})
        job["applications_count"] = count
    
    return [JobResponse(**job) for job in jobs]

@api_router.put("/jobs/{job_id}/status")
async def update_job_status(
    job_id: str,
    status: str,
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "hr":
        raise HTTPException(status_code=403, detail="Only HR can update jobs")
    
    # Allow any HR to update job status (not just the creator)
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    if status not in ['active', 'closed', 'draft']:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    await db.jobs.update_one({"id": job_id}, {"$set": {"status": status}})
    return {"message": "Job status updated"}

# ============== APPLICATION ENDPOINTS ==============

@api_router.post("/applications", response_model=ApplicationResponse)
async def apply_for_job(
    job_id: str = Form(...),
    cover_letter: Optional[str] = Form(None),
    resume: Optional[UploadFile] = File(None),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "candidate":
        raise HTTPException(status_code=403, detail="Only candidates can apply")
    
    # Check if job exists
    job = await db.jobs.find_one({"id": job_id, "status": "active"}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or closed")
    
    # Check if already applied
    existing = await db.applications.find_one({
        "job_id": job_id,
        "candidate_id": current_user["id"]
    })
    if existing:
        raise HTTPException(status_code=400, detail="Already applied for this job")
    
    # Get resume text from uploaded file or profile
    profile = current_user.get("profile", {})
    resume_text = ""
    resume_file_data = None
    resume_filename = None
    resume_content_type = None
    candidate_skills = profile.get("skills", [])
    
    if resume:
        # Read the file content once
        content = await resume.read()
        # Store the original file as binary
        resume_file_data = content
        resume_filename = resume.filename
        resume_content_type = resume.content_type
        # Extract text from the content we already read
        if resume.content_type == 'application/pdf':
            resume_text = extract_text_from_pdf(content)
        elif resume.content_type == 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
            resume_text = extract_text_from_docx(content)
        else:
            resume_text = ""
    else:
        # Fall back to profile resume
        resume_text = profile.get("resume_text", "")
        resume_file_data = profile.get("resume_file_data")
        resume_filename = profile.get("resume_filename")
        resume_content_type = profile.get("resume_content_type")
    
    # Calculate match score
    match_score, skills_match = calculate_match_score(
        resume_text,
        job["description"],
        job["skills_required"],
        candidate_skills
    )
    
    app_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    app_doc = {
        "id": app_id,
        "job_id": job_id,
        "job_title": job["title"],
        "candidate_id": current_user["id"],
        "candidate_name": current_user["name"],
        "candidate_email": current_user["email"],
        "cover_letter": cover_letter,
        "resume_text": resume_text,
        "resume_file_data": resume_file_data,
        "resume_filename": resume_filename,
        "resume_content_type": resume_content_type,
        "match_score": match_score,
        "skills_match": skills_match,
        "status": "pending",
        "applied_at": now,
        "skills": candidate_skills,
        "cgpa": profile.get("cgpa"),
        "education": profile.get("education"),
        "experience_years": profile.get("experience_years", 0)
    }
    
    await db.applications.insert_one(app_doc)
    
    return ApplicationResponse(**app_doc)

@api_router.get("/candidate/applications", response_model=List[ApplicationResponse])
async def get_my_applications(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "candidate":
        raise HTTPException(status_code=403, detail="Only candidates can access this")
    
    applications = await db.applications.find(
        {"candidate_id": current_user["id"]},
        {"_id": 0}
    ).sort("applied_at", -1).to_list(100)
    
    return [ApplicationResponse(**app) for app in applications]

@api_router.get("/hr/applications/{job_id}", response_model=List[ApplicationResponse])
async def get_job_applications(
    job_id: str,
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "hr":
        raise HTTPException(status_code=403, detail="Only HR can access this")
    
    # Allow any HR to view applications for any job
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    applications = await db.applications.find(
        {"job_id": job_id},
        {"_id": 0}
    ).sort("match_score", -1).to_list(100)
    
    return [ApplicationResponse(**app) for app in applications]

@api_router.put("/hr/applications/{application_id}/status")
async def update_application_status(
    application_id: str,
    status: str,
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "hr":
        raise HTTPException(status_code=403, detail="Only HR can update applications")
    
    if status not in ['pending', 'reviewed', 'shortlisted', 'rejected']:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    application = await db.applications.find_one({"id": application_id}, {"_id": 0})
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Allow any HR to update application status
    await db.applications.update_one({"id": application_id}, {"$set": {"status": status}})
    return {"message": "Application status updated"}
    return {"message": "Application status updated"}

@api_router.get("/hr/download-resume/{candidate_id}")
async def download_resume(
    candidate_id: str,
    job_id: str,
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "hr":
        raise HTTPException(status_code=403, detail="Only HR can download resumes")
    
    # Get the application for this candidate and job
    application = await db.applications.find_one({
        "candidate_id": candidate_id,
        "job_id": job_id
    }, {"_id": 0})
    
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Get resume file data from application
    resume_file_data = application.get("resume_file_data")
    resume_filename = application.get("resume_filename", "resume.pdf")
    resume_content_type = application.get("resume_content_type", "application/pdf")
    
    # If no file data, fall back to text (for old applications)
    if not resume_file_data:
        resume_text = application.get("resume_text", "")
        if not resume_text:
            raise HTTPException(status_code=404, detail="Resume not found for this application")
        
        # Return as text file for old applications
        candidate_name = application.get("candidate_name", "candidate").replace(" ", "_")
        filename = f"{candidate_name}_resume.txt"
        
        return Response(
            content=resume_text,
            media_type="text/plain",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"'
            }
        )
    
    # Return the original file for new applications
    candidate_name = application.get("candidate_name", "candidate").replace(" ", "_")
    # Keep the original extension
    file_extension = resume_filename.split('.')[-1] if '.' in resume_filename else 'pdf'
    filename = f"{candidate_name}_resume.{file_extension}"
    
    return Response(
        content=resume_file_data,
        media_type=resume_content_type,
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )

# ============== ANALYTICS ENDPOINTS ==============

@api_router.get("/hr/analytics")
async def get_hr_analytics(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "hr":
        raise HTTPException(status_code=403, detail="Only HR can access this")
    
    # Show analytics for ALL jobs, not just current HR's jobs
    total_jobs = await db.jobs.count_documents({})
    active_jobs = await db.jobs.count_documents({"status": "active"})
    
    # Get all job IDs
    all_jobs = await db.jobs.find({}, {"id": 1, "_id": 0}).to_list(1000)
    job_ids = [j["id"] for j in all_jobs]
    
    total_applications = await db.applications.count_documents({"job_id": {"$in": job_ids}})
    shortlisted = await db.applications.count_documents({"job_id": {"$in": job_ids}, "status": "shortlisted"})
    pending = await db.applications.count_documents({"job_id": {"$in": job_ids}, "status": "pending"})
    
    return {
        "total_jobs": total_jobs,
        "active_jobs": active_jobs,
        "total_applications": total_applications,
        "shortlisted": shortlisted,
        "pending": pending
    }

@api_router.get("/candidate/analytics")
async def get_candidate_analytics(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "candidate":
        raise HTTPException(status_code=403, detail="Only candidates can access this")
    
    total = await db.applications.count_documents({"candidate_id": current_user["id"]})
    pending = await db.applications.count_documents({"candidate_id": current_user["id"], "status": "pending"})
    shortlisted = await db.applications.count_documents({"candidate_id": current_user["id"], "status": "shortlisted"})
    rejected = await db.applications.count_documents({"candidate_id": current_user["id"], "status": "rejected"})
    
    # Calculate average match score
    applications = await db.applications.find(
        {"candidate_id": current_user["id"]},
        {"match_score": 1, "_id": 0}
    ).to_list(100)
    
    avg_score = 0
    if applications:
        avg_score = sum(app["match_score"] for app in applications) / len(applications)
    
    return {
        "total_applications": total,
        "pending": pending,
        "shortlisted": shortlisted,
        "rejected": rejected,
        "average_match_score": round(avg_score, 1)
    }

# ============== HEALTH CHECK ==============

@api_router.get("/")
async def root():
    return {"message": "SmartHire ATS API is running", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/favicon.ico")
async def favicon():
    return Response(status_code=204)  # No content

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        log_level="info"
    )
