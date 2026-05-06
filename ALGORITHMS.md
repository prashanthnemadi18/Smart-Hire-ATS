# Algorithms Used in Smart Hire ATS

This document provides a comprehensive overview of all algorithms and techniques implemented in the Smart Hire - Applicant Tracking System.

---

## Table of Contents
1. [Resume Matching Algorithm](#1-resume-matching-algorithm)
2. [Text Processing & NLP](#2-text-processing--nlp)
3. [Authentication & Security](#3-authentication--security)
4. [Search & Filtering](#4-search--filtering)
5. [Data Structures](#5-data-structures)

---

## 1. Resume Matching Algorithm

### 1.1 TF-IDF (Term Frequency-Inverse Document Frequency)

**Purpose**: Calculate the importance of words in the resume relative to the job description.

**How it works**:
```
TF-IDF(word) = TF(word) × IDF(word)

Where:
- TF (Term Frequency) = (Number of times word appears in document) / (Total words in document)
- IDF (Inverse Document Frequency) = log(Total documents / Documents containing the word)
```

**Implementation Location**: `backend/server.py` (Line 229-262)

**Use Case**: 
- Converts resume text and job description into numerical vectors
- Identifies important keywords that distinguish documents
- Reduces the weight of common words (like "the", "and")

**Example**:
```python
from sklearn.feature_extraction.text import TfidfVectorizer

vectorizer = TfidfVectorizer(stop_words='english', max_features=1000)
tfidf_matrix = vectorizer.fit_transform([resume_text, job_description])
```

---

### 1.2 Cosine Similarity

**Purpose**: Measure the similarity between resume and job description vectors.

**Formula**:
```
Cosine Similarity = (A · B) / (||A|| × ||B||)

Where:
- A · B = Dot product of vectors A and B
- ||A|| = Magnitude of vector A
- ||B|| = Magnitude of vector B

Result ranges from 0 (completely different) to 1 (identical)
```

**Implementation Location**: `backend/server.py` (Line 244)

**Use Case**:
- Compares TF-IDF vectors of resume and job description
- Provides a similarity score between 0 and 1
- Accounts for 70% of the final match score

**Example**:
```python
from sklearn.metrics.pairwise import cosine_similarity

similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
# Returns: 0.75 (75% similar)
```

---

### 1.3 Skills Matching Algorithm

**Purpose**: Calculate exact match percentage for required skills.

**Algorithm**:
```
Skills Match Score = (Matched Skills / Total Required Skills) × 100

Steps:
1. Convert all skills to lowercase for case-insensitive matching
2. Check if each required skill appears in:
   - Resume text
   - Candidate's profile skills list
3. Count matched skills
4. Calculate percentage
```

**Implementation Location**: `backend/server.py` (Line 247-254)

**Weight**: 30% of final match score

**Example**:
```
Required Skills: ["Python", "React", "MongoDB", "Docker"]
Candidate Has: ["Python", "React", "JavaScript"]

Matched: ["Python", "React"] = 2 skills
Score: 2/4 = 50% → 15% contribution to final score
```

---

### 1.4 Weighted Score Calculation

**Purpose**: Combine text similarity and skills match into final score.

**Formula**:
```
Final Score = (Cosine Similarity × 0.7) + (Skills Match × 0.3)
Final Score = min(Final Score × 100, 100)

Breakdown:
- Text Similarity: 70% weight
- Skills Match: 30% weight
- Result capped at 100%
```

**Implementation Location**: `backend/server.py` (Line 257-259)

**Example Calculation**:
```
Cosine Similarity: 0.65 (65%)
Skills Match: 3/4 = 0.75 (75%)

Final Score = (0.65 × 0.7) + (0.75 × 0.3)
            = 0.455 + 0.225
            = 0.68
            = 68%
```

---

## 2. Text Processing & NLP

### 2.1 Text Preprocessing

**Purpose**: Clean and normalize text for better matching accuracy.

**Steps**:
1. Convert to lowercase
2. Remove special characters and punctuation
3. Remove extra whitespace
4. Tokenization (split into words)

**Implementation Location**: `backend/server.py` (Line 203-217)

**Algorithm**:
```python
def preprocess_text(text: str) -> str:
    # Convert to lowercase
    text = text.lower()
    
    # Remove special characters
    text = re.sub(r'[^a-z0-9\s]', ' ', text)
    
    # Remove extra whitespace
    text = ' '.join(text.split())
    
    return text
```

---

### 2.2 Stop Words Removal

**Purpose**: Remove common words that don't add meaning (the, is, at, etc.)

**Implementation**: Built into TfidfVectorizer with `stop_words='english'`

**Common Stop Words Removed**:
- Articles: a, an, the
- Prepositions: in, on, at, to, from
- Conjunctions: and, but, or
- Pronouns: he, she, it, they

---

### 2.3 PDF Text Extraction

**Purpose**: Extract text content from PDF resumes.

**Library**: PyPDF2

**Algorithm**:
```python
def extract_text_from_pdf(pdf_content: bytes) -> str:
    1. Create PDF reader from bytes
    2. Iterate through all pages
    3. Extract text from each page
    4. Concatenate all text
    5. Return combined text
```

**Implementation Location**: `backend/server.py` (Line 176-188)

---

### 2.4 DOCX Text Extraction

**Purpose**: Extract text content from Word document resumes.

**Library**: python-docx

**Algorithm**:
```python
def extract_text_from_docx(docx_content: bytes) -> str:
    1. Create Document object from bytes
    2. Iterate through all paragraphs
    3. Extract text from each paragraph
    4. Join with newlines
    5. Return combined text
```

**Implementation Location**: `backend/server.py` (Line 190-201)

---

## 3. Authentication & Security

### 3.1 Password Hashing (bcrypt)

**Purpose**: Securely store user passwords.

**Algorithm**: bcrypt with salt rounds

**How it works**:
```
1. Generate random salt
2. Combine password + salt
3. Apply bcrypt hashing function
4. Store hashed password

Verification:
1. User provides password
2. Retrieve stored hash
3. Hash provided password with same salt
4. Compare hashes
```

**Implementation Location**: `backend/server.py` (Line 103-110)

**Security Features**:
- Adaptive hashing (can increase rounds over time)
- Built-in salt generation
- Resistant to rainbow table attacks
- Slow by design (prevents brute force)

---

### 3.2 JWT (JSON Web Token) Authentication

**Purpose**: Stateless authentication for API requests.

**Algorithm**: HS256 (HMAC with SHA-256)

**Token Structure**:
```
Header.Payload.Signature

Header: {"alg": "HS256", "typ": "JWT"}
Payload: {"id": "user_id", "email": "user@email.com", "role": "candidate", "exp": 1234567890}
Signature: HMACSHA256(base64(header) + "." + base64(payload), secret_key)
```

**Implementation Location**: `backend/server.py` (Line 112-125)

**Process**:
1. User logs in with credentials
2. Server verifies password
3. Server creates JWT with user data
4. Client stores token
5. Client sends token in Authorization header
6. Server verifies token signature
7. Server extracts user data from token

**Expiration**: 7 days (configurable)

---

## 4. Search & Filtering

### 4.1 MongoDB Query Optimization

**Purpose**: Efficiently retrieve and filter job listings and applications.

**Techniques Used**:

1. **Indexed Queries**:
```python
# Query by indexed fields for fast retrieval
await db.jobs.find({"status": "active"})
await db.applications.find({"candidate_id": user_id})
```

2. **Projection** (Select specific fields):
```python
await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
# Excludes _id and password from results
```

3. **Sorting**:
```python
.sort("applied_at", -1)  # Sort by date, newest first
.sort("match_score", -1)  # Sort by score, highest first
```

---

### 4.2 Client-Side Filtering

**Purpose**: Filter jobs and applications in real-time on the frontend.

**Algorithm**: Array filter with multiple conditions

**Implementation**: `frontend/src/pages/*.js`

**Example**:
```javascript
const filteredJobs = jobs.filter(job => {
    // Search filter
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Type filter
    const matchesType = selectedType === 'all' || job.type === selectedType;
    
    // Location filter
    const matchesLocation = selectedLocation === 'all' || job.location === selectedLocation;
    
    return matchesSearch && matchesType && matchesLocation;
});
```

---

## 5. Data Structures

### 5.1 Document-Based Storage (MongoDB)

**Structure**: JSON-like documents with flexible schema

**Collections**:

1. **Users Collection**:
```json
{
    "id": "uuid",
    "email": "string",
    "password": "hashed_string",
    "name": "string",
    "role": "candidate|hr",
    "profile": {
        "skills": ["array"],
        "education": "string",
        "experience_years": "number",
        "resume_text": "string",
        "resume_file_data": "binary",
        "resume_filename": "string",
        "resume_content_type": "string"
    }
}
```

2. **Jobs Collection**:
```json
{
    "id": "uuid",
    "title": "string",
    "company": "string",
    "description": "string",
    "skills_required": ["array"],
    "experience_min": "number",
    "experience_max": "number",
    "location": "string",
    "salary_range": "string",
    "type": "string",
    "status": "active|closed",
    "hr_id": "uuid",
    "posted_date": "ISO8601"
}
```

3. **Applications Collection**:
```json
{
    "id": "uuid",
    "job_id": "uuid",
    "candidate_id": "uuid",
    "candidate_name": "string",
    "candidate_email": "string",
    "cover_letter": "string",
    "resume_text": "string",
    "resume_file_data": "binary",
    "resume_filename": "string",
    "resume_content_type": "string",
    "match_score": "float",
    "skills_match": ["array"],
    "status": "pending|reviewed|shortlisted|rejected",
    "applied_at": "ISO8601"
}
```

---

### 5.2 State Management (React Context API)

**Purpose**: Manage global application state.

**Pattern**: Context Provider + useContext Hook

**Implementation**: `frontend/src/context/AuthContext.js`

**Structure**:
```javascript
AuthContext = {
    user: {id, email, name, role},
    token: "jwt_token",
    login: function,
    logout: function,
    register: function
}
```

---

## 6. Performance Optimizations

### 6.1 Lazy Loading

**Purpose**: Load components only when needed.

**Implementation**: React.lazy() and Suspense

**Benefits**:
- Reduced initial bundle size
- Faster page load times
- Better user experience

---

### 6.2 Debouncing

**Purpose**: Limit the rate of function execution (e.g., search input).

**Algorithm**:
```javascript
function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}
```

**Use Case**: Search input - wait for user to stop typing before searching

---

### 6.3 Caching

**Purpose**: Store frequently accessed data to reduce database queries.

**Implementation**:
- Browser localStorage for auth tokens
- React state for fetched data
- MongoDB indexes for fast queries

---

## 7. Algorithm Complexity Analysis

### Time Complexity

| Algorithm | Best Case | Average Case | Worst Case |
|-----------|-----------|--------------|------------|
| TF-IDF Vectorization | O(n) | O(n) | O(n) |
| Cosine Similarity | O(n) | O(n) | O(n) |
| Skills Matching | O(m × n) | O(m × n) | O(m × n) |
| Password Hashing | O(1) | O(1) | O(1) |
| JWT Verification | O(1) | O(1) | O(1) |
| MongoDB Query | O(log n) | O(log n) | O(n) |

Where:
- n = number of words/features in document
- m = number of skills to match

### Space Complexity

| Component | Space Complexity |
|-----------|------------------|
| TF-IDF Matrix | O(n × m) |
| Resume Storage | O(file_size) |
| User Sessions | O(active_users) |
| Job Listings | O(total_jobs) |

---

## 8. Libraries & Frameworks

### Backend
- **FastAPI**: Async web framework
- **scikit-learn**: TF-IDF and Cosine Similarity
- **PyPDF2**: PDF text extraction
- **python-docx**: DOCX text extraction
- **bcrypt**: Password hashing
- **PyJWT**: JWT token generation
- **motor**: Async MongoDB driver

### Frontend
- **React**: UI framework
- **Framer Motion**: Animation library
- **Axios**: HTTP client
- **Tailwind CSS**: Utility-first CSS

---

## 9. Future Algorithm Enhancements

### Potential Improvements:

1. **Machine Learning Model**:
   - Train a neural network on historical hiring data
   - Predict candidate success probability
   - Use BERT or GPT for semantic understanding

2. **Advanced NLP**:
   - Named Entity Recognition (NER) for extracting skills
   - Sentiment analysis on cover letters
   - Keyword extraction using RAKE or TextRank

3. **Recommendation System**:
   - Collaborative filtering for job recommendations
   - Content-based filtering for candidate suggestions
   - Hybrid approach combining both

4. **Ranking Algorithm**:
   - Learning to Rank (LTR) for better candidate ordering
   - Consider multiple factors: experience, education, location
   - Personalized ranking based on HR preferences

5. **Clustering**:
   - K-means clustering to group similar candidates
   - Hierarchical clustering for skill categorization
   - DBSCAN for outlier detection

---

## 10. Conclusion

The Smart Hire ATS uses a combination of:
- **Information Retrieval**: TF-IDF, Cosine Similarity
- **Natural Language Processing**: Text preprocessing, tokenization
- **Cryptography**: bcrypt, JWT
- **Database Optimization**: Indexing, projection, sorting
- **Web Technologies**: REST API, React state management

This multi-algorithm approach ensures accurate candidate-job matching while maintaining security, performance, and scalability.

---

**Last Updated**: January 2025  
**Version**: 1.0  
**Project**: Smart Hire - Applicant Tracking System
