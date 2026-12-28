# SmartHire ATS

SmartHire ATS is a full-stack Applicant Tracking System built with **React** and **FastAPI** backed by **MongoDB**. It supports two roles — **Recruiters (HR)** and **Candidates** — with JWT authentication, role-based access control, PDF/DOCX resume parsing, and TF-IDF + skill-overlap candidate matching.

---

## Problem Statement

Hiring teams often review resumes manually across spreadsheets and email threads, while candidates receive little visibility into where their application stands. SmartHire centralizes job posting, resume intake, skill-based ranking, and application status tracking in one web application.

---

## Features

### Recruiters (HR)
- Create, edit, publish, close, draft, and delete job postings
- View applicants per job sorted by automated match score
- Inspect matched skills, education, CGPA, experience, and cover letters
- Download candidate resumes safely with sanitized filenames
- Update application status (`pending`, `reviewed`, `shortlisted`, `rejected`)
- View recruiter-scoped analytics (total jobs, active jobs, applications, pending, shortlisted)

### Candidates
- Maintain a reusable profile with skills, education, CGPA (0–10), experience, and default resume
- Browse and filter active jobs by keyword and employment type
- Apply using either the saved profile resume or a newly uploaded PDF/DOCX file (up to 5 MB)
- View automated match scores and track application status updates in real time

---

## Technology Stack

### Frontend
- **React 18** with **React Router v6** (route-level code splitting via `React.lazy`)
- **Tailwind CSS** with a neutral slate + blue design system
- **Axios** centralized API client with auth interceptors
- **Framer Motion** (subtle modal/drawer transitions, respects `prefers-reduced-motion`)
- **Lucide React** icons
- **CRACO** (`@/*` alias & PostCSS configuration)

### Backend
- **FastAPI** (modular routers, Pydantic v2 validation, lifespan hooks)
- **Motor** (async MongoDB driver) with unique and query indexes
- **PyJWT** + **bcrypt** for stateless authentication and password hashing
- **scikit-learn** (`TfidfVectorizer` + cosine similarity) for resume-to-job matching
- **PyPDF2** & **python-docx** for PDF/DOCX text extraction

---

## System Architecture

```mermaid
flowchart LR
    UI["React SPA (frontend/)"] -->|REST + Bearer JWT| API["FastAPI App (backend/main.py)"]
    API --> Routers["Routers: auth, jobs, candidate, applications, hr"]
    Routers --> Services["Services: matching, file validation, job queries"]
    Routers --> Security["Security: bcrypt, PyJWT, RBAC dependencies"]
    Services --> DB[("MongoDB (Motor async client)")]
    Routers --> DB
```

### Matching Score Formula
Each application receives a score from `0` to `100`:
- **70%** TF-IDF cosine similarity between resume text and job description + required skills
- **30%** Exact word-boundary skill overlap between required job skills and candidate resume/profile skills

---

## Folder Structure

```text
Smart-Hire-ATS/
├── backend/
│   ├── app/
│   │   ├── config.py              # Environment config & production secret checks
│   │   ├── database.py            # Async Motor client & index initialization
│   │   ├── security.py            # Password hashing, JWT helpers, RBAC guards
│   │   ├── schemas/               # Pydantic request/response models
│   │   │   ├── auth.py
│   │   │   ├── candidate.py
│   │   │   ├── job.py
│   │   │   └── application.py
│   │   ├── services/              # Pure business logic & query helpers
│   │   │   ├── file_validation.py
│   │   │   ├── jobs_service.py
│   │   │   └── matching.py
│   │   └── routers/               # HTTP endpoints by domain
│   │       ├── auth.py
│   │       ├── candidate.py
│   │       ├── jobs.py
│   │       ├── applications.py
│   │       ├── hr.py
│   │       └── health.py
│   ├── tests/
│   │   └── test_core.py           # Unit tests for validation, auth, matching
│   ├── main.py                    # FastAPI app factory, CORS, error handler
│   ├── server.py                  # Compatibility shim for `uvicorn server:app`
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                # Badge, EmptyState, LoadingSkeleton, Modal, StatCard
│   │   │   ├── ApplicantCard.js
│   │   │   ├── ApplicationModal.js
│   │   │   ├── CandidateProfileModal.js
│   │   │   ├── ErrorBoundary.js
│   │   │   ├── JobFormModal.js
│   │   │   ├── JobListingsSection.js
│   │   │   ├── Navbar.js
│   │   │   └── ProtectedRoute.js
│   │   ├── context/
│   │   │   ├── AuthContext.js
│   │   │   └── ToastContext.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── JobList.js
│   │   │   ├── JobDetails.js
│   │   │   ├── CandidateDashboard.js
│   │   │   ├── HRDashboard.js
│   │   │   └── NotFound.js
│   │   ├── services/
│   │   │   └── api.js             # Single Axios instance + domain API modules
│   │   ├── utils/
│   │   │   ├── formatters.js      # Dates, error extraction, file validation
│   │   │   └── status.js          # Status badges & match score tiers
│   │   ├── App.js
│   │   ├── index.css
│   │   └── index.js
│   ├── .env.example
│   ├── craco.config.js
│   ├── jsconfig.json
│   ├── package.json
│   └── tailwind.config.js
├── .gitignore
└── README.md
```

---

## Local Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB 5.0+ (local service or Atlas connection string)

### 1. Clone the Repository

```bash
git clone https://github.com/prashanthnemadi18/SmartHire-ATS.git
cd Smart-Hire-ATS
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv

# Windows (PowerShell)
.venv\Scripts\Activate.ps1
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # On macOS/Linux: cp .env.example .env
```

Generate a strong JWT secret:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Update `backend/.env` with your MongoDB URL and secret, then start the server:

```bash
uvicorn main:app --reload --port 8000
```

Interactive OpenAPI docs are available at `http://localhost:8000/docs`.

### 3. Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env   # On macOS/Linux: cp .env.example .env
npm start
```

The app runs at `http://localhost:3000`.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGO_URL` | Yes | — | MongoDB connection URI |
| `DB_NAME` | No | `smarthire_db` | Database name |
| `JWT_SECRET` | Yes | — | Signing key (≥32 chars required in `production`) |
| `JWT_EXPIRATION_HOURS` | No | `24` | Token lifetime in hours |
| `ENVIRONMENT` | No | `development` | `development` or `production` |
| `CORS_ORIGINS` | No | `http://localhost:3000` | Comma-separated allowed origins (no `*` in `production`) |
| `MAX_RESUME_SIZE_MB` | No | `5` | Maximum uploaded resume size in MB |
| `PORT` | No | `8000` | Server port |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `REACT_APP_BACKEND_URL` | No | `http://localhost:8000` | Backend origin URL (no trailing slash) |

---

## API Overview

Base URL: `http://localhost:8000/api`

### Authentication
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a `candidate` or `hr` account |
| `POST` | `/auth/login` | Public | Authenticate and receive a Bearer JWT |
| `GET` | `/auth/me` | Bearer | Get current authenticated user |

### Jobs
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/jobs` | Public | List jobs (supports `status`, `search`, `job_type`) |
| `GET` | `/jobs/{job_id}` | Public | Get job details |
| `POST` | `/jobs` | HR | Create a job posting |
| `PUT` | `/jobs/{job_id}` | HR (owner) | Update a job posting |
| `PUT` | `/jobs/{job_id}/status` | HR (owner) | Update job status (`{ "status": "active" \| "draft" \| "closed" }`) |
| `DELETE` | `/jobs/{job_id}` | HR (owner) | Delete a job and its applications |

### Candidate
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/candidate/profile` | Candidate | Get saved profile & resume status |
| `PUT` | `/candidate/profile` | Candidate | Update skills, education, CGPA, experience |
| `POST` | `/candidate/upload-resume` | Candidate | Upload default PDF/DOCX resume |
| `GET` | `/candidate/applications` | Candidate | List own applications |
| `GET` | `/candidate/analytics` | Candidate | Get application summary & average match score |

### Applications & HR
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/applications` | Candidate | Submit job application (`multipart/form-data`) |
| `GET` | `/hr/jobs` | HR | List jobs created by the authenticated recruiter |
| `GET` | `/hr/applications/{job_id}` | HR (owner) | List applications for a job sorted by match score |
| `PUT` | `/hr/applications/{application_id}/status` | HR (owner) | Update status (`{ "status": "pending" \| "reviewed" \| "shortlisted" \| "rejected" }`) |
| `GET` | `/hr/download-resume/{candidate_id}?job_id=...` | HR (owner) | Download candidate resume |
| `GET` | `/hr/analytics` | HR | Get recruiter-scoped hiring metrics |

---

## Testing

```bash
# Backend unit tests
cd backend
pip install -r requirements-dev.txt
pytest

# Frontend build verification
cd frontend
npm run build
```

---

## Screenshots

Add screenshots to `docs/screenshots/` and link them here (e.g., landing page, job board, recruiter dashboard, candidate dashboard).

---

## Future Improvements

- Move binary resume storage from MongoDB documents to S3 / cloud object storage (presigned URLs)
- Add integration tests against a test MongoDB instance or mocked Motor collections
- Add email notifications when application status changes
- Add pagination on job listings and applicant lists
- Add password reset and email verification flows

---

## License

MIT License — see project repository for details.
