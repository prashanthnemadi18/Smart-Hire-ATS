import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  MapPin, 
  Users, 
  Loader,
  FileText
} from 'lucide-react';
import axios from 'axios';
import ApplicationModal from './ApplicationModal';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

function JobListingsSection({ token }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/api/jobs?status=active`);
      setJobs(response.data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError('Unable to load job listings. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = (jobId, jobTitle) => {
    setSelectedJob({ id: jobId, title: jobTitle });
    setIsModalOpen(true);
  };

  const handleApplicationSuccess = (applicationData) => {
    console.log('Application submitted successfully:', applicationData);
    // Refresh jobs to update application counts
    fetchJobs();
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedJob(null);
  };

  if (loading) {
    return (
      <div className="glass-card p-12 flex items-center justify-center">
        <Loader className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card p-6 text-center">
        <p className="text-red-400">{error}</p>
        <button 
          onClick={fetchJobs}
          className="mt-4 btn-primary py-2 px-4"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-6"
      >
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary-400" />
          Available Jobs
        </h2>

        {jobs.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <p>No active jobs available at the moment.</p>
            <p className="text-sm mt-2">Check back later for new opportunities!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary-500/30 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-white text-lg mb-1">
                      {job.title}
                    </h3>
                    <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                      {job.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-3 text-sm text-gray-400 mb-3">
                      {job.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-secondary-400" />
                          {job.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-blue-400" />
                        {job.applications_count} {job.applications_count === 1 ? 'application' : 'applications'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {job.skills_required && job.skills_required.slice(0, 4).map((skill, i) => (
                        <span 
                          key={i} 
                          className="px-2.5 py-1 rounded-lg bg-primary-500/10 border border-primary-500/20 text-xs text-primary-300"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skills_required && job.skills_required.length > 4 && (
                        <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-400">
                          +{job.skills_required.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleApply(job.id, job.title)}
                    className="btn-primary py-2.5 px-6 whitespace-nowrap self-start lg:self-center"
                  >
                    Apply
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Application Modal */}
      {selectedJob && (
        <ApplicationModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          jobId={selectedJob.id}
          jobTitle={selectedJob.title}
          token={token}
          onSuccess={handleApplicationSuccess}
        />
      )}
    </div>
  );
}

export default JobListingsSection;
