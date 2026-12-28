import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  TrendingUp,
  UserCog,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import JobListingsSection from '../components/JobListingsSection';
import CandidateProfileModal from '../components/CandidateProfileModal';
import Badge from '../components/ui/Badge';
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';
import { CardListSkeleton, StatsRowSkeleton } from '../components/ui/LoadingSkeleton';
import { candidateApi } from '../services/api';
import { extractApiError, formatDate } from '../utils/formatters';
import { APPLICATION_STATUS_META, getMatchScoreMeta } from '../utils/status';

function CandidateDashboard() {
  const [applications, setApplications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setError('');
      const [appsRes, analyticsRes, profileRes] = await Promise.all([
        candidateApi.getApplications(),
        candidateApi.getAnalytics(),
        candidateApi.getProfile(),
      ]);
      setApplications(appsRes.data);
      setAnalytics(analyticsRes.data);
      setProfile(profileRes.data);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const appliedJobIds = useMemo(
    () => new Set(applications.map((app) => app.job_id)),
    [applications]
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">Candidate dashboard</h1>
            <p className="text-sm text-slate-600 mt-1">
              Manage your profile, browse open roles, and track application status.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="btn-secondary shrink-0"
          >
            <UserCog className="w-4 h-4" />
            Edit profile &amp; resume
          </button>
        </div>

        {loading ? (
          <>
            <StatsRowSkeleton count={4} />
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
                aria-label="Application summary"
                className="grid grid-cols-2 lg:grid-cols-4 gap-4"
              >
                <StatCard label="Total applications" value={analytics.total_applications} icon={FileText} />
                <StatCard label="Pending" value={analytics.pending} icon={Clock} />
                <StatCard label="Shortlisted" value={analytics.shortlisted} icon={CheckCircle2} />
                <StatCard
                  label="Avg match score"
                  value={`${analytics.average_match_score}%`}
                  icon={TrendingUp}
                />
              </section>
            )}

            {/* Profile summary bar */}
            {profile && (
              <section className="surface-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">Profile readiness</h2>
                    <Badge
                      className={
                        profile.has_resume
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }
                    >
                      {profile.has_resume ? 'Resume uploaded' : 'No default resume'}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600">
                    {profile.skills?.length > 0
                      ? `Skills: ${profile.skills.join(', ')}`
                      : 'Add your skills and resume to speed up applications and improve match scores.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 shrink-0 self-start md:self-center"
                >
                  Update profile
                </button>
              </section>
            )}

            {/* Recent applications */}
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Your applications</h2>

              {applications.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No applications yet"
                  description="Apply to an open position below to track your progress and match score here."
                />
              ) : (
                <div className="surface-card divide-y divide-slate-200 overflow-hidden">
                  {applications.map((app) => {
                    const statusMeta =
                      APPLICATION_STATUS_META[app.status] || APPLICATION_STATUS_META.pending;
                    const matchMeta = getMatchScoreMeta(app.match_score || 0);
                    return (
                      <div
                        key={app.id}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="min-w-0">
                          <Link
                            to={`/jobs/${app.job_id}`}
                            className="text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                          >
                            {app.job_title}
                          </Link>
                          <p className="text-xs text-slate-500 mt-1">
                            {app.company ? `${app.company} · ` : ''}
                            Applied {formatDate(app.applied_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge className={matchMeta.badgeClass}>
                            Match: {(app.match_score || 0).toFixed(1)}%
                          </Badge>
                          <Badge className={statusMeta.className}>{statusMeta.label}</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Open roles */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">Open roles</h2>
                <Link to="/jobs" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                  Browse all
                </Link>
              </div>
              <JobListingsSection
                appliedJobIds={appliedJobIds}
                hasProfileResume={Boolean(profile?.has_resume)}
                onApplied={fetchData}
              />
            </section>
          </>
        )}
      </main>

      <CandidateProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profile={profile}
        onUpdated={fetchData}
      />
    </div>
  );
}

export default CandidateDashboard;
