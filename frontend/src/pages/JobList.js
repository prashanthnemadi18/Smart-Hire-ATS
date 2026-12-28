import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ChevronRight, Clock, DollarSign, MapPin, Search, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { CardListSkeleton } from '../components/ui/LoadingSkeleton';
import { jobsApi } from '../services/api';
import { extractApiError, formatDate } from '../utils/formatters';

const JOB_TYPE_FILTERS = ['All', 'Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];

function JobList() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await jobsApi.list({ status: 'active' });
      setJobs(response.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load job postings right now.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesType = selectedType === 'All' || job.job_type === selectedType;
      if (!matchesType) return false;
      if (!query) return true;
      return (
        job.title.toLowerCase().includes(query) ||
        (job.company || '').toLowerCase().includes(query) ||
        (job.location || '').toLowerCase().includes(query) ||
        (job.description || '').toLowerCase().includes(query) ||
        (job.skills_required || []).some((skill) => skill.toLowerCase().includes(query))
      );
    });
  }, [jobs, searchTerm, selectedType]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900">Open positions</h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse active roles and apply directly with your resume.
          </p>
        </div>

        {/* Search & filters */}
        <div className="surface-card p-4 mb-6 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="job-search" className="sr-only">
              Search jobs by title, company, location, or skill
            </label>
            <input
              id="job-search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by title, company, location, or skill..."
              className="input-field pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by employment type">
            {JOB_TYPE_FILTERS.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                aria-pressed={selectedType === type}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  selectedType === type
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <CardListSkeleton count={4} />
        ) : error ? (
          <div className="surface-card p-8 text-center">
            <p className="text-sm text-rose-700 mb-4">{error}</p>
            <button type="button" onClick={fetchJobs} className="btn-secondary">
              Retry
            </button>
          </div>
        ) : filteredJobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No matching jobs found"
            description={
              jobs.length === 0
                ? 'There are currently no active job postings.'
                : 'Try adjusting your search keywords or employment type filter.'
            }
            action={
              (searchTerm || selectedType !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedType('All');
                  }}
                  className="btn-secondary"
                >
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-500">
              Showing {filteredJobs.length} of {jobs.length} active {jobs.length === 1 ? 'role' : 'roles'}
            </p>
            {filteredJobs.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="block surface-card p-6 hover:border-slate-300 hover:shadow-card-hover transition-all group"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h2 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {job.title}
                      </h2>
                      {job.job_type && <Badge>{job.job_type}</Badge>}
                    </div>

                    {job.company && (
                      <p className="text-sm font-medium text-slate-700 mb-2">{job.company}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mb-3">
                      {job.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {job.location}
                        </span>
                      )}
                      {job.salary_range && (
                        <span className="inline-flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5" />
                          {job.salary_range}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Posted {formatDate(job.created_at)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {job.applications_count} {job.applications_count === 1 ? 'applicant' : 'applicants'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {job.skills_required.slice(0, 5).map((skill) => (
                        <Badge key={skill} className="bg-blue-50 text-blue-700 border-blue-100">
                          {skill}
                        </Badge>
                      ))}
                      {job.skills_required.length > 5 && (
                        <Badge>+{job.skills_required.length - 5} more</Badge>
                      )}
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 group-hover:translate-x-0.5 transition-transform shrink-0">
                    View details
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default JobList;
