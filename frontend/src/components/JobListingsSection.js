import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, MapPin, Users } from 'lucide-react';
import ApplicationModal from './ApplicationModal';
import Badge from './ui/Badge';
import EmptyState from './ui/EmptyState';
import { CardListSkeleton } from './ui/LoadingSkeleton';
import { jobsApi } from '../services/api';
import { extractApiError } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

function JobListingsSection({ appliedJobIds = new Set(), hasProfileResume = false, onApplied }) {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await jobsApi.list({ status: 'active' });
      setJobs(response.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load open positions.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleSuccess = (application) => {
    toast.success(`Applied to ${application.job_title} (Match score: ${application.match_score.toFixed(1)}%)`);
    fetchJobs();
    if (onApplied) {
      onApplied(application);
    }
  };

  if (loading) {
    return <CardListSkeleton count={2} />;
  }

  if (error) {
    return (
      <div className="surface-card p-6 text-center">
        <p className="text-sm text-rose-700 mb-3">{error}</p>
        <button type="button" onClick={fetchJobs} className="btn-secondary">
          Try again
        </button>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="No open roles right now"
        description="Check back soon for new job postings from recruiters."
      />
    );
  }

  return (
    <>
      <div className="divide-y divide-slate-200 surface-card overflow-hidden">
        {jobs.map((job) => {
          const alreadyApplied = appliedJobIds.has(job.id);
          return (
            <div
              key={job.id}
              className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Link
                    to={`/jobs/${job.id}`}
                    className="text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                  >
                    {job.title}
                  </Link>
                  {job.job_type && <Badge>{job.job_type}</Badge>}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mb-2.5">
                  {job.company && <span className="font-medium text-slate-700">{job.company}</span>}
                  {job.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {job.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {job.applications_count} {job.applications_count === 1 ? 'applicant' : 'applicants'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {job.skills_required.slice(0, 4).map((skill) => (
                    <Badge key={skill} className="bg-blue-50 text-blue-700 border-blue-100">
                      {skill}
                    </Badge>
                  ))}
                  {job.skills_required.length > 4 && (
                    <Badge>+{job.skills_required.length - 4} more</Badge>
                  )}
                </div>
              </div>

              <div className="shrink-0">
                {alreadyApplied ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4" />
                    Applied
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="btn-primary py-2"
                  >
                    Apply
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ApplicationModal
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        job={selectedJob}
        hasProfileResume={hasProfileResume}
        onSuccess={handleSuccess}
      />
    </>
  );
}

export default JobListingsSection;
