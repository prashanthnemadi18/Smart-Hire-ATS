# 🚀 SmartHire ATS - Applicant Tracking System

A modern, simple, and efficient Applicant Tracking System built with React and FastAPI. SmartHire helps HR professionals manage job postings and candidates find their dream jobs with ease.

## 👨‍💻 Author

**Prashanth Nemadi**

- 🔗 GitHub: [github.com/prashanthnemadi18](https://github.com/prashanthnemadi18)
- 💼 LinkedIn: [linkedin.com/in/prashanth-nemadi](https://www.linkedin.com/in/prashanth-nemadi/)

---

## 📋 About The Project

SmartHire ATS is a full-stack web application that streamlines the hiring process. It provides two distinct user experiences:

- **HR Dashboard**: Post jobs, manage applications, and track candidates
- **Candidate Dashboard**: Browse jobs, apply with one click, and track application status

The application features a clean, simple, and traditional design focused on usability and clarity.

---

## ✨ Features

### For HR Professionals
- 📝 Create and manage job postings
- 👥 View and manage candidate applications
- 📊 Track hiring analytics and statistics
- ✅ Update application status (Pending, Reviewed, Shortlisted, Rejected)
- 🎯 AI-powered candidate matching scores

### For Candidates
- 🔍 Browse and search available jobs
- 📄 Upload resume and manage profile
- 💼 Apply to jobs with cover letters
- 📈 Track application status in real-time
- 🎯 View match scores for each application

---

## 🛠️ Technologies Used

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Axios** - HTTP requests
- **CRACO** - Create React App Configuration Override

### Backend
- **FastAPI** - Python web framework
- **MongoDB** - NoSQL database
- **PyMongo** - MongoDB driver
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Python-Multipart** - File uploads

---

## 📁 Project Structure

```
SmartHire-ATS/
│
├── backend/
│   ├── server.py              # FastAPI application
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Backend environment variables
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js           # Navigation bar
│   │   │   └── ProtectedRoute.js   # Route protection
│   │   ├── context/
│   │   │   └── AuthContext.js      # Authentication context
│   │   ├── pages/
│   │   │   ├── Home.js             # Landing page
│   │   │   ├── Login.js            # Login page
│   │   │   ├── Register.js         # Registration page
│   │   │   ├── HRDashboard.js      # HR dashboard
│   │   │   ├── CandidateDashboard.js  # Candidate dashboard
│   │   │   ├── JobList.js          # Job listings
│   │   │   └── JobDetails.js       # Job details & apply
│   │   ├── App.js              # Main app component
│   │   ├── index.js            # Entry point
│   │   └── index.css           # Global styles
│   ├── public/
│   │   └── index.html          # HTML template
│   ├── package.json            # Node dependencies
│   ├── tailwind.config.js      # Tailwind configuration
│   ├── craco.config.js         # CRACO configuration
│   └── .env                    # Frontend environment variables
│
├── .gitignore                  # Git ignore file
└── README.md                   # Project documentation
```

---

## 📦 Requirements

### Backend Requirements
- Python 3.8+
- MongoDB 4.0+
- pip (Python package manager)

### Frontend Requirements
- Node.js 14+
- npm or yarn

---

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/prashanthnemadi18/SmartHire-ATS.git
cd SmartHire-ATS
```

### 2. Setup MongoDB

Make sure MongoDB is installed and running on your system:

```bash
# Start MongoDB service
mongod
```

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv

# Activate virtual environment
# On Windows:venv\Scripts\activate
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
# Add the following:
# MONGODB_URL=mongodb://localhost:27017
# JWT_SECRET=your_secret_key_here
# DATABASE_NAME=smarthire_db

# Run the backend server
python -m uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

Backend will run on: `http://localhost:8000`

### 4. Frontend Setup

Open a new terminal:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file
# Add the following:
# REACT_APP_BACKEND_URL=http://localhost:8000

# Run the frontend
npm run start:craco
```

Frontend will run on: `http://localhost:3000`

---

## 🎯 How It Works

### User Registration & Login
1. Users register as either **HR** or **Candidate**
2. Credentials are securely stored with bcrypt password hashing
3. JWT tokens are used for authentication

### For HR Users
1. **Create Jobs**: Post new job openings with required skills and details
2. **Manage Applications**: View all applications for each job
3. **Review Candidates**: See candidate profiles, match scores, and resumes
4. **Update Status**: Change application status through the workflow
5. **Analytics**: View hiring statistics and metrics

### For Candidates
1. **Build Profile**: Add skills, education, experience, and upload resume
2. **Browse Jobs**: Search and filter available job postings
3. **Apply**: Submit applications with optional cover letters
4. **Track Progress**: Monitor application status in real-time
5. **Match Scores**: See how well you match each job (AI-powered)

### AI Matching Algorithm
The system calculates match scores based on:
- Skills overlap between candidate and job requirements
- Experience level match
- Education requirements
- CGPA (if applicable)

---

## 🎨 Design Philosophy

SmartHire features a **simple, clean, and traditional** design:

- ✅ White backgrounds for clarity
- ✅ Blue primary color (#3b82f6) for consistency
- ✅ Minimal animations for smooth experience
- ✅ Clear layouts for easy navigation
- ✅ Simple icons (emojis) for visual appeal
- ✅ Mobile-responsive design

---

## 🔐 Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Protected routes on frontend and backend
- Secure file upload handling
- Environment variables for sensitive data

---

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Jobs
- `GET /api/jobs` - Get all active jobs
- `GET /api/jobs/{job_id}` - Get job details
- `POST /api/jobs` - Create job (HR only)
- `PUT /api/jobs/{job_id}/status` - Update job status (HR only)

### Applications
- `POST /api/applications` - Apply to job (Candidate only)
- `GET /api/candidate/applications` - Get my applications
- `GET /api/hr/applications/{job_id}` - Get job applications (HR only)
- `PUT /api/hr/applications/{app_id}/status` - Update application status (HR only)

### Profile
- `GET /api/candidate/profile` - Get candidate profile
- `PUT /api/candidate/profile` - Update candidate profile
- `POST /api/candidate/upload-resume` - Upload resume

### Analytics
- `GET /api/hr/analytics` - Get HR analytics
- `GET /api/candidate/analytics` - Get candidate analytics

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the MIT License.

---

## 📞 Contact

**Prashanth Nemadi**

- GitHub: [@prashanthnemadi18](https://github.com/prashanthnemadi18)
- LinkedIn: [Prashanth Nemadi](https://www.linkedin.com/in/prashanth-nemadi/)

---

## 🙏 Acknowledgments

- React team for the amazing framework
- FastAPI for the modern Python web framework
- Tailwind CSS for the utility-first CSS framework
- MongoDB for the flexible database solution

---

**Made with ❤️ by Prashanth Nemadi**
