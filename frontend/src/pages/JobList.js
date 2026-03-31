import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  Search, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Clock, 
  ChevronRight, 
  Loader, 
  Filter 
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

function JobList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      try {
        const response = await axios.get(`${API_URL}/api/jobs?status=active`);
        setJobs(response.data);
      } catch (e) {
        console.error("Backend might be down, using mock data");
        setJobs([
          { 
            id: 1, 
            title: "Senior React Developer", 
            company: "TechCorp Inc.",
            location: "Remote", 
            salary_range: "$120k - $150k",
            type: "Full-time",
            posted_date: "2023-10-01",
            skills_required: ["React", "TypeScript", "Node.js"],
            description: "We are looking for an experienced React developer to join our team..."
          },
          { 
            id: 2, 
            title: "Backend Python Engineer", 
            company: "DataSystems",
            location: "New York, NY", 
            salary_range: "$130k - $160k",
            type: "On-site",
            posted_date: "2023-10-05",
            skills_required: ["Python", "Django", "AWS"],
            description: "Join our backend team to build scalable data pipelines..."
          },
          { 
            id: 3, 
            title: "UX/UI Designer", 
            company: "Creative Studio",
            location: "London, UK", 
            salary_range: "$90k - $110k",
            type: "Hybrid",
            posted_date: "2023-10-10",
            skills_required: ["Figma", "Adobe XD", "Prototyping"],
            description: "Design beautiful and intuitive user interfaces for our clients..."
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (job.description && job.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (job.skills_required && job.skills_required.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase())))
  );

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

  return (
    <div className="min-h-screen bg-white pt-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-secondary-400"
          >
            Find Your Dream Job
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-blue-600 max-w-2xl mx-auto"
          >
            Explore {jobs.length} exciting opportunities tailored for you
          </motion.p>
        </div>

        {/* Search Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12 max-w-3xl mx-auto"
        >
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition-opacity duration-300" />
            <div className="relative flex items-center bg-surface border border-blue-200 rounded-xl p-2 shadow-xl">
              <Search className="w-6 h-6 text-blue-600 ml-4" />
              <input
                type="text"
                placeholder="Search by title, skills, or keywords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent border-none focus:ring-0 text-blue-900 placeholder-gray-500 px-4 py-3 text-lg"
              />
              <button className="hidden md:flex items-center gap-2 bg-white/10 hover:bg-white/20 text-blue-900 px-4 py-2 rounded-lg transition-colors border border-blue-200">
                <Filter className="w-4 h-4" />
                Filters
              </button>
            </div>
          </div>
        </motion.div>

        {/* Jobs Grid */}
        {filteredJobs.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-16 text-center"
          >
            <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-200">
              <Search className="w-10 h-10 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold text-blue-900 mb-3">No Jobs Found</h3>
            <p className="text-blue-600 text-lg">Try adjusting your search terms</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredJobs.map((job, index) => (
              <motion.div 
                key={job.id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 md:p-8 hover:border-primary-500/30 transition-all cursor-pointer group relative overflow-hidden"
                onClick={() => navigate(`/jobs/${job.id}`)}
              >
                {/* Hover Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-secondary-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                <div className="relative z-10 flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-2xl font-bold text-blue-900 group-hover:text-primary-400 transition-colors">
                        {job.title}
                      </h3>
                      {job.type && (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-500/10 text-primary-400 border border-primary-500/20 whitespace-nowrap md:hidden">
                          {job.type}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-lg text-blue-800 mb-4 font-medium">{job.company || "Company Name"}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-blue-600 mb-6">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-secondary-400" /> 
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-green-400" /> 
                        {job.salary_range || "Competitive"}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-blue-400" /> 
                        {new Date(job.posted_date || Date.now()).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {job.skills_required && job.skills_required.slice(0, 5).map((skill, i) => (
                        <span key={i} className="px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
                          {skill}
                        </span>
                      ))}
                      {job.skills_required && job.skills_required.length > 5 && (
                        <span className="px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
                          +{job.skills_required.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end gap-4">
                    {job.type && (
                      <span className="hidden md:inline-block px-4 py-1.5 rounded-full text-sm font-semibold bg-primary-500/10 text-primary-400 border border-primary-500/20">
                        {job.type}
                      </span>
                    )}
                    <button className="w-full md:w-auto btn-primary py-3 px-6 flex items-center justify-center gap-2 group-hover:translate-x-1 transition-transform">
                      View Details
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default JobList;
