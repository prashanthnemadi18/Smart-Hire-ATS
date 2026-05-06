import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, 
  Users, 
  FileText, 
  Clock, 
  CheckCircle, 
  Plus, 
  X, 
  MapPin, 
  DollarSign, 
  GraduationCap, 
  Layers, 
  Loader,
  Edit
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

function HRDashboard() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    skills_required: '',
    experience_min: '',
    experience_max: '',
    education_required: '',
    location: '',
    salary_range: ''
  });

  const fetchData = useCallback(async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [jobsRes, analyticsRes] = await Promise.all([
        axios.get(`${API_URL}/api/hr/jobs`, { headers }), // Use HR-specific endpoint to show all jobs
        axios.get(`${API_URL}/api/hr/analytics`, { headers })
      ]);

      setJobs(jobsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const data = {
        ...jobForm,
        skills_required: jobForm.skills_required.split(',').map(s => s.trim()).filter(s => s),
        experience_min: parseInt(jobForm.experience_min) || 0,
        experience_max: parseInt(jobForm.experience_max) || 10
      };

      await axios.post(`${API_URL}/api/jobs`, data, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Job created successfully!');
      setShowCreateForm(false);
      setJobForm({
        title: '',
        description: '',
        skills_required: '',
        experience_min: '',
        experience_max: '',
        education_required: '',
        location: '',
        salary_range: ''
      });
      fetchData();
    } catch (error) {
      alert('Error creating job: ' + (error.response?.data?.detail || error.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (jobId, newStatus) => {
    try {
      await axios.put(`${API_URL}/api/jobs/${jobId}/status?status=${newStatus}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (error) {
      alert('Error updating status: ' + (error.response?.data?.detail || error.message));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <Loader className="w-12 h-12 text-blue-600 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
            >
              HR Dashboard
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="text-purple-600"
            >
              Manage job postings and track applications
            </motion.p>
          </div>
          <motion.button 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="btn-primary py-3 px-6 flex items-center gap-2"
          >
            {showCreateForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            {showCreateForm ? 'Cancel' : 'Create New Job'}
          </motion.button>
        </div>

        {/* Analytics Cards */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            {[
              { label: 'Total Jobs', value: analytics.total_jobs, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-100' },
              { label: 'Active Jobs', value: analytics.active_jobs, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
              { label: 'Applications', value: analytics.total_applications, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-100' },
              { label: 'Pending', value: analytics.pending, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100' },
              { label: 'Shortlisted', value: analytics.shortlisted, icon: Users, color: 'text-pink-600', bg: 'bg-pink-100' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${stat.bg} group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className={`w-7 h-7 ${stat.color}`} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Create Job Form */}
        <AnimatePresence>
          {showCreateForm && (
            <motion.div
              initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
              animate={{ opacity: 1, height: 'auto', overflow: 'visible' }}
              exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
              className="mb-8"
            >
              <div className="glass-card p-8 border-2 border-blue-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Briefcase className="w-6 h-6 text-blue-600" />
                  Create New Job Posting
                </h2>
                
                <form onSubmit={handleCreateJob} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Job Title</label>
                      <input
                        type="text"
                        value={jobForm.title}
                        onChange={(e) => setJobForm({...jobForm, title: e.target.value})}
                        required
                        className="input-field"
                        placeholder="e.g. Senior Frontend Developer"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Location</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          value={jobForm.location}
                          onChange={(e) => setJobForm({...jobForm, location: e.target.value})}
                          required
                          className="input-field pl-12"
                          placeholder="e.g. Remote / New York"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Description</label>
                    <textarea
                      value={jobForm.description}
                      onChange={(e) => setJobForm({...jobForm, description: e.target.value})}
                      required
                      className="input-field min-h-[120px]"
                      placeholder="Job description..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Skills (comma separated)</label>
                      <div className="relative">
                        <Layers className="absolute left-4 top-3 w-5 h-5 text-gray-400" />
                        <textarea
                          value={jobForm.skills_required}
                          onChange={(e) => setJobForm({...jobForm, skills_required: e.target.value})}
                          required
                          className="input-field pl-12 min-h-[80px]"
                          placeholder="React, Node.js, TypeScript..."
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">Min Exp (Years)</label>
                          <input
                            type="number"
                            value={jobForm.experience_min}
                            onChange={(e) => setJobForm({...jobForm, experience_min: e.target.value})}
                            required
                            className="input-field"
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">Max Exp (Years)</label>
                          <input
                            type="number"
                            value={jobForm.experience_max}
                            onChange={(e) => setJobForm({...jobForm, experience_max: e.target.value})}
                            required
                            className="input-field"
                            placeholder="10"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Salary Range</label>
                        <div className="relative">
                          <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input
                            type="text"
                            value={jobForm.salary_range}
                            onChange={(e) => setJobForm({...jobForm, salary_range: e.target.value})}
                            className="input-field pl-12"
                            placeholder="e.g. $100k - $150k"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Education Required</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={jobForm.education_required}
                        onChange={(e) => setJobForm({...jobForm, education_required: e.target.value})}
                        className="input-field pl-12"
                        placeholder="e.g. Bachelors in CS"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-4">
                    <button 
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="btn-secondary px-8"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary px-8"
                    >
                      {isSubmitting ? <Loader className="w-5 h-5 animate-spin" /> : 'Create Job'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Job List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">All Job Postings</h2>
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card hover:border-blue-300 transition-all group cursor-pointer"
                onClick={() => navigate(`/jobs/${job.id}`)}
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{job.title}</h3>
                    <div className="flex items-center gap-4 mt-2 text-gray-600 text-sm">
                      <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>
                      <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> Posted: {new Date(job.posted_date || Date.now()).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {job.applications_count || 0} Applicants</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={job.status}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleStatusChange(job.id, e.target.value);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value="active">Active</option>
                      <option value="closed">Closed</option>
                      <option value="draft">Draft</option>
                    </select>
                    <button 
                      onClick={(e) => e.stopPropagation()}
                      className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 hover:text-blue-600 transition-colors"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12 glass-card">
              <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No jobs posted yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HRDashboard;
