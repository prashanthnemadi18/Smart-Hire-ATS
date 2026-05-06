import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  DollarSign, 
  Clock, 
  Briefcase, 
  GraduationCap, 
  Layers, 
  CheckCircle, 
  Send, 
  Loader, 
  ArrowLeft 
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

function JobDetails() {
  const { jobId } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [applying, setApplying] = useState(false);

  const fetchJobDetails = async () => {
    try {
      try {
        const jobRes = await axios.get(`${API_URL}/api/jobs/${jobId}`);
        setJob(jobRes.data);

        if (user && token) {
          if (user.role === 'hr') {
            const appsRes = await axios.get(`${API_URL}/api/hr/applications/${jobId}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            setApplications(appsRes.data);
          } else if (user.role === 'candidate') {
            const myAppsRes = await axios.get(`${API_URL}/api/candidate/applications`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            const applied = myAppsRes.data.some(app => app.job_id === jobId);
            setHasApplied(applied);
          }
        }
      } catch (e) {
        console.error("Backend might be down, using mock data");
        setJob({
          id: jobId,
          title: "Senior React Developer",
          company: "TechCorp Inc.",
          location: "Remote",
          salary_range: "$120k - $150k",
          type: "Full-time",
          posted_date: "2023-10-01",
          skills_required: ["React", "TypeScript", "Node.js", "Redux", "Tailwind CSS"],
          description: "We are looking for an experienced React developer to join our team. You will be responsible for building high-quality, scalable web applications.",
          experience_min: 3,
          experience_max: 5,
          education_required: "Bachelors in Computer Science"
        });
      }
    } catch (error) {
      console.error('Error fetching job details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!token) {
      navigate('/login');
      return;
    }

    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('job_id', jobId);
      formData.append('cover_letter', coverLetter);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      await axios.post(`${API_URL}/api/applications`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('Application submitted successfully!');
      setHasApplied(true);
      setCoverLetter('');
      setResumeFile(null);
      fetchJobDetails();
    } catch (error) {
      alert('Error applying: ' + (error.response?.data?.detail || error.message));
    } finally {
      setApplying(false);
    }
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await axios.put(`${API_URL}/api/hr/applications/${applicationId}/status?status=${newStatus}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchJobDetails();
    } catch (error) {
      alert('Error updating status: ' + (error.response?.data?.detail || error.message));
    }
  };

  const handleDownloadResume = async (candidateId, candidateName) => {
    try {
      const response = await axios.get(`${API_URL}/api/hr/download-resume/${candidateId}?job_id=${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      // Get the content type from response headers
      const contentType = response.headers['content-type'] || 'application/pdf';
      
      // Get filename from Content-Disposition header if available
      const contentDisposition = response.headers['content-disposition'];
      let filename = `${candidateName.replace(/\s+/g, '_')}_resume.pdf`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1];
        }
      }
      
      // Create a blob with the correct content type
      const blob = new Blob([response.data], { type: contentType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert('Error downloading resume: ' + (error.response?.data?.detail || error.message));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <Loader className="w-12 h-12 text-primary-500 animate-spin" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-gray-900">
          <h2 className="text-2xl font-bold mb-4">Job Not Found</h2>
          <button onClick={() => navigate('/jobs')} className="btn-primary">Back to Jobs</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-blue-600 hover:text-purple-600 mb-8 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Back to Jobs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-8"
            >
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{job.title}</h1>
                {job.type && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-300">
                    {job.type}
                  </span>
                )}
              </div>
              
              <p className="text-xl text-purple-600 mb-6 font-medium">{job.company}</p>
              
              <div className="flex flex-wrap gap-6 text-blue-700 mb-8">
                <span className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple-600" /> 
                  {job.location}
                </span>
                <span className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" /> 
                  {job.salary_range || "Competitive"}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" /> 
                  {new Date(job.posted_date || Date.now()).toLocaleDateString()}
                </span>
              </div>

              <div className="h-px bg-gray-200 my-8" />

              <div className="space-y-6">
                <section>
                  <h2 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-blue-600" />
                    Description
                  </h2>
                  <p className="text-blue-800 leading-relaxed whitespace-pre-line">
                    {job.description}
                  </p>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-purple-600" />
                    Requirements
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-50 rounded-xl p-4 border border-white/5">
                      <span className="text-sm text-blue-600 block mb-1">Experience</span>
                      <span className="font-semibold text-blue-900">{job.experience_min} - {job.experience_max} Years</span>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-4 border border-white/5">
                      <span className="text-sm text-blue-600 block mb-1">Education</span>
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-blue-600" />
                        <span className="font-semibold text-blue-900">{job.education_required || "Not specified"}</span>
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    Skills Required
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {job.skills_required && job.skills_required.map((skill, index) => (
                      <span key={index} className="px-4 py-2 rounded-lg bg-purple-50 border border-blue-200 text-blue-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              </div>
            </motion.div>

            {/* HR View: Applications List */}
            {user?.role === 'hr' && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-8"
              >
                <h2 className="text-2xl font-bold text-blue-900 mb-6">Applications ({applications.length})</h2>
                <div className="space-y-4">
                  {applications.map((app) => {
                    const matchScore = app.match_score || 0;
                    const getMatchScoreColor = (score) => {
                      if (score >= 70) return { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30', label: 'High Match' };
                      if (score >= 50) return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30', label: 'Medium Match' };
                      return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', label: 'Low Match' };
                    };
                    const matchColors = getMatchScoreColor(matchScore);

                    return (
                      <div key={app.id} className="p-6 rounded-xl bg-blue-50 border border-blue-200">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-bold text-blue-900">{app.candidate_name}</h3>
                              <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${matchColors.bg} ${matchColors.text} ${matchColors.border}`}>
                                {matchScore.toFixed(1)}% {matchColors.label}
                              </div>
                            </div>
                            <p className="text-blue-600 text-sm">{app.candidate_email}</p>
                            <p className="text-purple-600 text-xs mt-1">Applied: {new Date(app.applied_at).toLocaleDateString()}</p>
                          </div>
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusUpdate(app.id, e.target.value)}
                            className={`px-3 py-1 rounded-lg text-sm font-semibold border bg-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                              app.status === 'pending' ? 'text-yellow-400 border-yellow-500/30' :
                              app.status === 'reviewed' ? 'text-blue-400 border-blue-500/30' :
                              app.status === 'shortlisted' ? 'text-green-400 border-green-500/30' :
                              'text-red-400 border-red-500/30'
                            }`}
                          >
                            <option value="pending" className="bg-purple-50 text-blue-800">Pending</option>
                            <option value="reviewed" className="bg-purple-50 text-blue-800">Reviewed</option>
                            <option value="shortlisted" className="bg-purple-50 text-blue-800">Shortlisted</option>
                            <option value="rejected" className="bg-purple-50 text-blue-800">Rejected</option>
                          </select>
                        </div>

                        {/* Match Score Progress Bar */}
                        <div className="mb-4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs text-blue-600">Match Score</span>
                            <span className={`text-xs font-semibold ${matchColors.text}`}>{matchScore.toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-blue-50 rounded-full h-2 overflow-hidden">
                            <div 
                              className={`h-full ${matchColors.bg.replace('/20', '')} transition-all duration-500`}
                              style={{ width: `${matchScore}%` }}
                            />
                          </div>
                        </div>

                        {/* Matched Skills */}
                        {app.skills_match && app.skills_match.length > 0 && (
                          <div className="mb-4">
                            <p className="text-xs text-blue-600 mb-2">Matched Skills:</p>
                            <div className="flex flex-wrap gap-2">
                              {app.skills_match.map((skill, idx) => (
                                <span key={idx} className="px-2 py-1 rounded-md bg-green-500/10 text-green-400 text-xs border border-green-500/20">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="bg-black/20 rounded-lg p-4 mb-4">
                          <p className="text-sm text-blue-600 mb-1">Cover Letter:</p>
                          <p className="text-blue-800 text-sm">{app.cover_letter || "No cover letter provided."}</p>
                        </div>

                        <div className="flex gap-4">
                          <button 
                            onClick={() => handleDownloadResume(app.candidate_id, app.candidate_name)}
                            className="text-blue-600 hover:text-purple-600 text-sm font-medium flex items-center gap-1 transition-colors"
                          >
                            Download Resume
                          </button>
                          <button className="text-blue-600 hover:text-purple-600 text-sm font-medium transition-colors">
                            View Profile
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {applications.length === 0 && (
                    <p className="text-purple-600 text-center py-8">No applications yet.</p>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6 sticky top-24"
            >
              {hasApplied ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/30">
                    <CheckCircle className="w-8 h-8 text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold text-blue-900 mb-2">Applied Successfully!</h3>
                  <p className="text-blue-600">
                    Your application has been sent to the hiring team.
                  </p>
                </div>
              ) : user?.role === 'hr' ? (
                <div className="text-center py-8">
                  <p className="text-blue-600">
                    You are viewing this job as an HR/Recruiter.
                  </p>
                  <button 
                    onClick={() => navigate('/hr/dashboard')}
                    className="mt-4 btn-secondary w-full"
                  >
                    Go to Dashboard
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="text-xl font-bold text-blue-900 mb-6">Apply Now</h3>
                  <form onSubmit={handleApply} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-blue-600 mb-1 block">Resume (Optional)</label>
                      <input
                        type="file"
                        accept=".pdf,.docx"
                        onChange={(e) => setResumeFile(e.target.files[0])}
                        className="w-full text-sm text-blue-800 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 file:cursor-pointer"
                      />
                      <p className="text-xs text-purple-600 mt-1">
                        Upload a new resume or we'll use your profile resume
                      </p>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-blue-600 mb-1 block">Cover Letter</label>
                      <textarea
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        className="input-field min-h-[150px]"
                        placeholder="Explain why you're a good fit for this role..."
                        required
                      />
                    </div>
                    
                    <button 
                      type="submit" 
                      disabled={applying}
                      className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                    >
                      {applying ? <Loader className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
                      Submit Application
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default JobDetails;
