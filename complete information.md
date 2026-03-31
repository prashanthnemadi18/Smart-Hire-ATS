# 🚀 SmartHire ATS - Applicant Tracking System: Complete Information

SmartHire ATS is a modern, end-to-end Applicant Tracking System designed to streamline the recruitment process using AI-driven resume screening and ranking. It provides distinct dashboards for HR professionals and job candidates, offering automated matching and comprehensive analytics.

---

## 🛠️ Technology Stack

### **Frontend**
- **Framework**: [React.js](https://reactjs.org/) (v18.2.0)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) for a modern, responsive UI.
- **Icons**: [Lucide-React](https://lucide.dev/) for intuitive iconography.
- **Animations**: [Framer Motion](https://www.framer.com/motion/) for smooth UI transitions.
- **State Management**: [React Context API](https://reactjs.org/docs/context.html) for global authentication and user state.
- **Navigation**: [React Router Dom](https://reactrouter.com/) (v6.20.0) for client-side routing.
- **API Communication**: [Axios](https://axios-http.com/) for handling backend requests.

### **Backend**
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python-based) for high-performance, asynchronous API endpoints.
- **Server**: [Uvicorn](https://www.uvicorn.org/) as the ASGI server.
- **Database**: [MongoDB](https://www.mongodb.com/) for flexible, document-based data storage.
- **Database Driver**: [Motor](https://motor.readthedocs.io/) for asynchronous MongoDB operations.
- **Security**: [JWT (JSON Web Tokens)](https://jwt.io/) for secure, stateless authentication.
- **Hashing**: [Bcrypt](https://pypi.org/project/bcrypt/) and [Passlib](https://passlib.readthedocs.io/) for secure password storage.

### **NLP & Machine Learning**
- **Libraries**: [Scikit-learn](https://scikit-learn.org/), [Pandas](https://pandas.pydata.org/), [NLTK](https://www.nltk.org/).
- **Vectorization**: TF-IDF (Term Frequency-Inverse Document Frequency).
- **Similarity**: Cosine Similarity for ranking resumes against job descriptions.

---

## 🧩 Core Modules

### **1. Authentication Module**
- Supports two primary roles: **Candidate** and **HR**.
- Secure registration and login using hashed passwords and JWT.
- Protected routes on the frontend based on user role.

### **2. Job Management Module**
- **HR**: Can create job listings with detailed requirements (skills, experience, education, etc.), update job status (active/closed), and monitor application counts.
- **Candidate**: Can browse and search for active job listings.

### **3. Candidate Profile Module**
- Candidates can manage their professional profile, including:
  - Skills (list)
  - Education & CGPA
  - Years of Experience
  - Resume Upload (supports PDF and DOCX formats).

### **4. Automated Application & Screening Module**
- Real-time text extraction from uploaded resumes.
- Automated calculation of a **Match Score** upon application.
- Identification of matched skills between the candidate's profile/resume and the job requirements.

### **5. Analytics Module**
- **HR Dashboard**: Insights into total jobs, active jobs, total applications, and status distribution (shortlisted, pending, etc.).
- **Candidate Dashboard**: Tracking application history, status updates, and average match scores across all applications.

---

## 🧠 Core Algorithm: Resume Ranking

The heart of SmartHire ATS is its ranking algorithm, which ensures HRs see the most relevant candidates first.

### **The Process:**
1.  **Preprocessing**: Text from resumes and job descriptions is normalized (lowercased, special characters removed).
2.  **TF-IDF Vectorization**: Converts text into numerical vectors, emphasizing unique and important keywords.
3.  **Cosine Similarity**: Measures the "distance" between the resume vector and the job description vector to determine semantic relevance.
4.  **Skill Matching**: Directly compares skills listed in the job requirements with those found in the candidate's profile and resume.
5.  **Scoring Logic**:
    - **Base Score**: 70% weighted from Cosine Similarity.
    - **Bonus Score**: 30% weighted based on the ratio of required skills matched.
    - **Final Score**: A percentage (0-100%) used to rank candidates in the HR view.

---

## 🔄 End-to-End Workflow

1.  **Job Posting**: HR posts a job requirement.
2.  **Profile Setup**: Candidate completes their profile and uploads a resume.
3.  **Application**: Candidate applies for a job; the system immediately parses the resume and calculates a match score using the NLP algorithm.
4.  **Review**: HR views the list of applicants for a job, ranked by their match score.
5.  **Decision**: HR can review details, shortlist, or reject candidates. Candidates see these status updates in real-time.

---

## 📂 Project Structure

```text
├── backend/                # FastAPI Application
│   ├── server.py           # Main server logic, models, and algorithms
│   ├── requirements.txt    # Python dependencies
│   └── .env                # Environment variables (DB URL, JWT Secret)
├── frontend/               # React Application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Main application views (Dashboards, Job Lists)
│   │   ├── context/        # Auth and state management
│   │   └── App.js          # Root component and routing
│   ├── tailwind.config.js  # Styling configuration
│   └── package.json        # Frontend dependencies
└── README.md               # Quick start guide
```

---

*This document provides a comprehensive technical overview of the SmartHire ATS project.*
