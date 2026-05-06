import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import JobListingsSection from '../components/JobListingsSection';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Briefcase, 
  Clock, 
  CheckCircle, 
  TrendingUp, 
  Loader
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

function CandidateDashboard() {
  const { token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [appsRes, analyticsRes] = await Promise.all([
        axios.get(`${API_URL}/api/candidate/applications`, { headers }),
        axios.get(`${API_URL}/api/candidate/analytics`, { headers })
      ]);

      setApplications(appsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-300',
      reviewed: 'bg-blue-100 text-blue-700 border-blue-300',
      shortlisted: 'bg-green-100 text-green-700 border-green-300',
      rejected: 'bg-red-100 text-red-700 border-red-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-300';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <Loader className="w-12 h-12 text-blue-600 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 pt-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
          >
            Candidate Dashboard
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-purple-600"
          >
            Browse jobs and track your applications
          </motion.p>
        </div>

        {/* Analytics Cards */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { label: 'Total Applications', value: analytics.total_applications, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100', gradient: 'from-blue-500 to-blue-600' },
              { label: 'Pending', value: analytics.pending, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100', gradient: 'from-yellow-500 to-yellow-600' },
              { label: 'Shortlisted', value: analytics.shortlisted, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', gradient: 'from-green-500 to-green-600' },
              { label: 'Avg Match Score', value: `${analytics.average_match_score}%`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100', gradient: 'from-purple-500 to-purple-600' }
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

        {/* Job Listings Section */}
        <div className="mb-8">
          <JobListingsSection token={token} />
        </div>

        {/* Applications Section */}
        <div className="w-full">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-green-600" />
              Recent Applications
            </h2>

            <div className="space-y-4">
              {applications.length > 0 ? (
                applications.map((app) => {
                  const matchScore = app.match_score || 0;
                  const getMatchScoreColor = (score) => {
                    if (score >= 70) return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' };
                    if (score >= 50) return { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300' };
                    return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' };
                  };
                  const matchColors = getMatchScoreColor(matchScore);

                  return (
                    <div 
                      key={app.id} 
                      className="p-5 rounded-xl bg-white border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 text-lg">{app.job_title}</h3>
                          <p className="text-gray-600 text-sm">{app.company}</p>
                          <p className="text-gray-500 text-xs mt-1">Applied on {new Date(app.applied_at).toLocaleDateString()}</p>
                        </div>
                        <div className="flex flex-col md:flex-row items-start md:items-center gap-3">
                          {/* Match Score Badge */}
                          <div className={`px-4 py-2 rounded-lg text-sm font-semibold border ${matchColors.bg} ${matchColors.text} ${matchColors.border}`}>
                            Match: {matchScore.toFixed(1)}%
                          </div>
                          {/* Status Badge */}
                          <span className={`px-4 py-2 rounded-lg text-sm font-semibold border ${getStatusColor(app.status)}`}>
                            {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Briefcase className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">No applications yet</p>
                  <p className="text-sm">Start applying to jobs to see them here!</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default CandidateDashboard;
