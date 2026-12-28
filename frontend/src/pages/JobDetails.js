import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  GraduationCap,
  Loader2,
  MapPin,
  Send,
  Upload,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ApplicantCard from '../components/ApplicantCard';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { CardListSkeleton } from '../components/ui/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { applicationsApi, candidateApi, hrApi, jobsApi } from '../services/api';
import {
  extractApiError,
  formatDate,
  parseDownloadFilename,
  validateResumeFile,
} from '../utils/formatters';
import { JOB_STATUS_META } from '../utils/status';

function JobDetails() {
  const { jobId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [hasApplied, setHasApplied] = useState(false);
  const [hasProfileResume, setHasProfileResume] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [formError, setFormError] = useState('');
  const [applying, setApplying] = useState(false);

  const isOwnerHr = Boolean(user && user.role === 'hr' && job && job.hr_id === user.id);

  const fetchJobDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const jobResponse = await jobsApi.get(jobId);
      const jobData = jobResponse.data;
      setJob(jobData);

      if (user?.role === 'hr' && jobData.hr_id === user.id) {
        const appsResponse = await hrApi.getJobApplications(jobId);
        setApplications(appsResponse.data);
      } else {
        setApplications([]);
      }

      if (user?.role === 'candidate') {
        const [myAppsRes, profileRes] = await Promise.all([
          candidateApi.getApplications(),
          candidateApi.getProfile(),
        ]);
        setHasApplied(myAppsRes.data.some((app) => app.job_id === jobId));
        setHasProfileResume(Boolean(profileRes.data.has_resume));
      } else {
        setHasApplied(false);
        setHasProfileResume(false);
      }
    } catch (err) {
      setError(extractApiError(err, 'Unable to load job details.'));
      setJob(null);
    } finally {
      setLoading(false);
    }
  }, [jobId, user]);

  useEffect(() => {
    if (!authLoading) {
      fetchJobDetails();
    }
  }, [authLoading, fetchJobDetails]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setFormError('');
    if (!file) return;
    const validationError = validateResumeFile(file);
    if (validationError) {
      setFormError(validationError);
      setResumeFile(null);
      event.target.value = '';
      return;
    }
    setResumeFile(file);
  };

  const handleApply = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!user) {
      navigate('/login', { state: { from: { pathname: `/jobs/${jobId}` } } });
      return;
    }

    if (!resumeFile && !hasProfileResume) {
      setFormError('Please upload a PDF or DOCX resume to apply.');
      return;
    }

    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('job_id', jobId);
      if (coverLetter.trim()) {
        formData.append('cover_letter', coverLetter.trim());
      }
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const response = await applicationsApi.apply(formData);
      toast.success(
        `Application submitted! Match score: ${response.data.match_score.toFixed(1)}%`
      );
      setHasApplied(true);
      setCoverLetter('');
      setResumeFile(null);
      fetchJobDetails();
    } catch (err) {
      setFormError(extractApiError(err, 'Unable to submit application.'));
    } finally {
      setApplying(false);
    }
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await hrApi.updateApplicationStatus(applicationId, newStatus);
      setApplications((prev) =>
        prev.map((app) => (app.id === applicationId ? { ...app, status: newStatus } : app))
      );
      toast.success(`Application marked as ${newStatus}.`);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update application status.'));
    }
  };

  const handleDownloadResume = async (candidateId, candidateName) => {
    try {
      const response = await hrApi.downloadResume(candidateId, jobId);
      const contentType = response.headers['content-type'] || 'application/pdf';
      const fallback = `${candidateName.replace(/\s+/g, '_')}_resume.pdf`;
      const filename = parseDownloadFilename(response.headers['content-disposition'], fallback);

      const blob = new Blob([response.data], { type: contentType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(extractApiError(err, 'Could not download resume.'));
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <CardListSkeleton count={2} />
        </main>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <EmptyState
            icon={AlertCircle}
            title="Job not available"
            description={error || 'This job posting could not be found.'}
            action={
              <Link to="/jobs" className="btn-primary">
                <ArrowLeft className="w-4 h-4" />
                Back to jobs
              </Link>
            }
          />
        </main>
      </div>
    );
  }

  const jobStatusMeta = JOB_STATUS_META[job.status] || JOB_STATUS_META.active;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to={user?.role === 'hr' ? '/hr/dashboard' : '/jobs'}
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {user?.role === 'hr' ? 'dashboard' : 'jobs'}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main column */}
          <div className="lg:col-span-2 space-y-6">
            <article className="surface-card p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900">{job.title}</h1>
                  {job.job_type && <Badge>{job.job_type}</Badge>}
                  <Badge className={jobStatusMeta.className}>{jobStatusMeta.label}</Badge>
                </div>

                {job.company && (
                  <p className="text-base font-medium text-slate-700 mb-3">{job.company}</p>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                  {job.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      {job.location}
                    </span>
                  )}
                  {job.salary_range && (
                    <span className="inline-flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-slate-400" />
                      {job.salary_range}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-400" />
                    Posted {formatDate(job.created_at)}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-6">
                <h2 className="text-base font-semibold text-slate-900 mb-2">About the role</h2>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {job.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs font-medium text-slate-500 mb-1">Experience</p>
                  <p className="text-sm font-semibold text-slate-900">
                    {job.experience_min} – {job.experience_max} years
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs font-medium text-slate-500 mb-1">Education</p>
                  <p className="text-sm font-semibold text-slate-900 inline-flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-slate-500" />
                    {job.education_required || 'Not specified'}
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-2.5">Required skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills_required.map((skill) => (
                    <Badge key={skill} className="bg-blue-50 text-blue-700 border-blue-100 py-1 px-3">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </article>

            {/* Recruiter owner view: ranked applicants */}
            {isOwnerHr && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Applicants ({applications.length})
                  </h2>
                  <p className="text-xs text-slate-500">Sorted by match score</p>
                </div>

                {applications.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title="No applications yet"
                    description="Candidates who apply to this role will appear here ranked by match score."
                  />
                ) : (
                  <div className="space-y-4">
                    {applications.map((application) => (
                      <ApplicantCard
                        key={application.id}
                        application={application}
                        onStatusChange={handleStatusUpdate}
                        onDownloadResume={handleDownloadResume}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:sticky lg:top-24">
            <div className="surface-card p-6">
              {user?.role === 'hr' ? (
                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-slate-900">Recruiter summary</h2>
                  <p className="text-sm text-slate-600">
                    {isOwnerHr
                      ? `This posting currently has ${job.applications_count} ${job.applications_count === 1 ? 'application' : 'applications'}.`
                      : `Posted by ${job.hr_name}. Only the posting owner can review its applicants.`}
                  </p>
                  <Link to="/hr/dashboard" className="btn-secondary w-full">
                    Go to HR dashboard
                  </Link>
                </div>
              ) : hasApplied ? (
                <div className="text-center py-4 space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">Application submitted</h2>
                  <p className="text-sm text-slate-600">
                    Track progress and view your match score in your dashboard.
                  </p>
                  <div className="pt-2">
                    <Link to="/candidate/dashboard" className="btn-secondary w-full">
                      View my applications
                    </Link>
                  </div>
                </div>
              ) : job.status !== 'active' ? (
                <div className="space-y-2 text-center py-3">
                  <h2 className="text-base font-semibold text-slate-900">Applications closed</h2>
                  <p className="text-sm text-slate-600">
                    This position is not accepting new applications right now.
                  </p>
                </div>
              ) : !user ? (
                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-slate-900">Apply for this role</h2>
                  <p className="text-sm text-slate-600">
                    Sign in with a candidate account to submit your resume and track your status.
                  </p>
                  <Link
                    to="/login"
                    state={{ from: { pathname: `/jobs/${jobId}` } }}
                    className="btn-primary w-full"
                  >
                    Sign in to apply
                  </Link>
                  <Link to="/register" className="btn-secondary w-full">
                    Create candidate account
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-4">
                  <h2 className="text-base font-semibold text-slate-900">Apply for this role</h2>

                  <div>
                    <label htmlFor="detail-resume" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Resume {!hasProfileResume && <span className="text-rose-600">*</span>}
                    </label>
                    <input
                      id="detail-resume"
                      type="file"
                      accept=".pdf,.docx"
                      onChange={handleFileChange}
                      disabled={applying}
                      className="hidden"
                    />
                    <label
                      htmlFor="detail-resume"
                      className={`flex items-center gap-2.5 px-3 py-3 border border-dashed rounded-lg cursor-pointer transition-colors ${
                        resumeFile
                          ? 'border-blue-400 bg-blue-50/50'
                          : 'border-slate-300 bg-slate-50 hover:border-blue-400'
                      }`}
                    >
                      {resumeFile ? (
                        <>
                          <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                          <span className="text-xs font-medium text-slate-900 truncate">
                            {resumeFile.name}
                          </span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-slate-500 shrink-0" />
                          <span className="text-xs text-slate-600">
                            {hasProfileResume ? 'Replace saved resume (optional)' : 'Upload PDF or DOCX (max 5 MB)'}
                          </span>
                        </>
                      )}
                    </label>
                    {hasProfileResume && !resumeFile && (
                      <p className="text-xs text-emerald-700 mt-1">
                        Using your saved profile resume.
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="detail-cover-letter" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Cover letter <span className="text-slate-400 font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="detail-cover-letter"
                      rows={5}
                      value={coverLetter}
                      onChange={(event) => setCoverLetter(event.target.value)}
                      disabled={applying}
                      maxLength={5000}
                      placeholder="Briefly explain why you are a good fit..."
                      className="input-field resize-y"
                    />
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button type="submit" disabled={applying} className="w-full btn-primary">
                    {applying ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit application
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default JobDetails;
