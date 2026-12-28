import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Edit2,
  FileText,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import JobFormModal from '../components/JobFormModal';
import Modal from '../components/ui/Modal';
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';
import { CardListSkeleton, StatsRowSkeleton } from '../components/ui/LoadingSkeleton';
import { useToast } from '../context/ToastContext';
import { hrApi, jobsApi } from '../services/api';
import { extractApiError, formatDate } from '../utils/formatters';
import { JOB_STATUS_META } from '../utils/status';

function HRDashboard() {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [deletingJob, setDeletingJob] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setError('');
      const [jobsRes, analyticsRes] = await Promise.all([
        hrApi.getJobs(),
        hrApi.getAnalytics(),
      ]);
      setJobs(jobsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenCreate = () => {
    setEditingJob(null);
    setJobModalOpen(true);
  };

  const handleOpenEdit = (job) => {
    setEditingJob(job);
    setJobModalOpen(true);
  };

  const handleSaveJob = async (payload) => {
    try {
      if (editingJob) {
        await jobsApi.update(editingJob.id, payload);
        toast.success('Job posting updated.');
      } else {
        await jobsApi.create(payload);
        toast.success('Job posting published.');
      }
      fetchData();
    } catch (err) {
      throw new Error(extractApiError(err, 'Failed to save job posting.'));
    }
  };

  const handleStatusChange = async (jobId, status) => {
    try {
      await jobsApi.updateStatus(jobId, status);
      toast.success(`Job status updated to ${status}.`);
      fetchData();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to update job status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingJob) return;
    setIsDeleting(true);
    try {
      await jobsApi.remove(deletingJob.id);
      toast.success('Job posting deleted.');
      setDeletingJob(null);
      fetchData();
    } catch (err) {
      toast.error(extractApiError(err, 'Unable to delete job posting.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">Recruiter dashboard</h1>
            <p className="text-sm text-slate-600 mt-1">
              Manage your job postings and review incoming applications.
            </p>
          </div>
          <button type="button" onClick={handleOpenCreate} className="btn-primary shrink-0">
            <Plus className="w-4 h-4" />
            New job posting
          </button>
        </div>

        {loading ? (
          <>
            <StatsRowSkeleton count={5} />
            <CardListSkeleton count={3} />
          </>
        ) : error ? (
          <div className="surface-card p-8 text-center">
            <p className="text-sm text-rose-700 mb-4">{error}</p>
            <button type="button" onClick={fetchData} className="btn-secondary">
              Retry
            </button>
          </div>
        ) : (
          <>
            {analytics && (
              <section
                aria-label="Hiring metrics"
                className="grid grid-cols-2 lg:grid-cols-5 gap-4"
              >
                <StatCard label="Total jobs" value={analytics.total_jobs} icon={Briefcase} />
                <StatCard label="Active jobs" value={analytics.active_jobs} icon={CheckCircle2} />
                <StatCard label="Applications" value={analytics.total_applications} icon={FileText} />
                <StatCard label="Pending review" value={analytics.pending} icon={Clock} />
                <StatCard label="Shortlisted" value={analytics.shortlisted} icon={Users} />
              </section>
            )}

            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Your job postings</h2>

              {jobs.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No job postings yet"
                  description="Create your first job opening to start receiving and ranking candidate applications."
                  action={
                    <button type="button" onClick={handleOpenCreate} className="btn-primary">
                      <Plus className="w-4 h-4" />
                      Create job posting
                    </button>
                  }
                />
              ) : (
                <div className="surface-card divide-y divide-slate-200 overflow-hidden">
                  {jobs.map((job) => {
                    const statusMeta = JOB_STATUS_META[job.status] || JOB_STATUS_META.active;
                    return (
                      <div
                        key={job.id}
                        className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/jobs/${job.id}`}
                            className="text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                          >
                            {job.title}
                          </Link>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                            {job.company && (
                              <span className="font-medium text-slate-700">{job.company}</span>
                            )}
                            {job.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {job.location}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              Posted {formatDate(job.created_at)}
                            </span>
                            <Link
                              to={`/jobs/${job.id}`}
                              className="inline-flex items-center gap-1 text-blue-600 font-medium hover:underline"
                            >
                              <Users className="w-3.5 h-3.5" />
                              {job.applications_count}{' '}
                              {job.applications_count === 1 ? 'applicant' : 'applicants'}
                            </Link>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <label htmlFor={`job-status-${job.id}`} className="sr-only">
                            Status for {job.title}
                          </label>
                          <select
                            id={`job-status-${job.id}`}
                            value={job.status}
                            onChange={(event) => handleStatusChange(job.id, event.target.value)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${statusMeta.className}`}
                          >
                            <option value="active" className="bg-white text-slate-900">Active</option>
                            <option value="draft" className="bg-white text-slate-900">Draft</option>
                            <option value="closed" className="bg-white text-slate-900">Closed</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(job)}
                            aria-label={`Edit ${job.title}`}
                            title="Edit job"
                            className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingJob(job)}
                            aria-label={`Delete ${job.title}`}
                            title="Delete job"
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <JobFormModal
        isOpen={jobModalOpen}
        onClose={() => setJobModalOpen(false)}
        initialJob={editingJob}
        onSubmit={handleSaveJob}
      />

      <Modal
        isOpen={Boolean(deletingJob)}
        onClose={() => setDeletingJob(null)}
        title="Delete job posting"
        subtitle={deletingJob?.title}
        size="max-w-md"
        busy={isDeleting}
      >
        <p className="text-sm text-slate-600 mb-6">
          This will permanently remove this posting and all{' '}
          {deletingJob?.applications_count || 0} associated applications. This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setDeletingJob(null)}
            disabled={isDeleting}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="btn bg-rose-600 text-white hover:bg-rose-700"
          >
            {isDeleting ? 'Deleting...' : 'Delete job'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default HRDashboard;
