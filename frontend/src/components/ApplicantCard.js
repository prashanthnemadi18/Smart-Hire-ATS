import React from 'react';
import { Download, GraduationCap, Mail } from 'lucide-react';
import Badge from './ui/Badge';
import { formatDate } from '../utils/formatters';
import { APPLICATION_STATUS_META, getMatchScoreMeta } from '../utils/status';

function ApplicantCard({ application, onStatusChange, onDownloadResume }) {
  const score = application.match_score || 0;
  const matchMeta = getMatchScoreMeta(score);
  const statusMeta = APPLICATION_STATUS_META[application.status] || APPLICATION_STATUS_META.pending;

  return (
    <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className="text-base font-semibold text-slate-900">{application.candidate_name}</h3>
            <Badge className={matchMeta.badgeClass}>
              {score.toFixed(1)}% · {matchMeta.label}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" />
              {application.candidate_email}
            </span>
            <span>Applied {formatDate(application.applied_at)}</span>
            {application.experience_years > 0 && (
              <span>{application.experience_years} yr{application.experience_years === 1 ? '' : 's'} exp</span>
            )}
            {application.cgpa != null && <span>CGPA {application.cgpa}</span>}
          </div>
          {application.education && (
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-600">
              <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
              {application.education}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor={`status-${application.id}`} className="sr-only">
            Update status for {application.candidate_name}
          </label>
          <select
            id={`status-${application.id}`}
            value={application.status}
            onChange={(event) => onStatusChange(application.id, event.target.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer focus:ring-2 focus:ring-blue-500/30 ${statusMeta.className}`}
          >
            <option value="pending" className="bg-white text-slate-900">Pending</option>
            <option value="reviewed" className="bg-white text-slate-900">Reviewed</option>
            <option value="shortlisted" className="bg-white text-slate-900">Shortlisted</option>
            <option value="rejected" className="bg-white text-slate-900">Rejected</option>
          </select>
        </div>
      </div>

      {/* Match score bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Match score</span>
          <span className="font-medium text-slate-700 tabular-nums">{score.toFixed(1)}%</span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${matchMeta.barClass}`}
            style={{ width: `${Math.min(Math.max(score, 0), 100)}%` }}
          />
        </div>
      </div>

      {application.skills_match?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1.5">Matched skills</p>
          <div className="flex flex-wrap gap-1.5">
            {application.skills_match.map((skill) => (
              <Badge key={skill} className="bg-emerald-50 text-emerald-700 border-emerald-200">
                {skill}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {application.cover_letter && (
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500 mb-1">Cover letter</p>
          <p className="text-sm text-slate-700 whitespace-pre-line">{application.cover_letter}</p>
        </div>
      )}

      <div className="flex items-center justify-between pt-1">
        {application.has_resume ? (
          <button
            type="button"
            onClick={() => onDownloadResume(application.candidate_id, application.candidate_name)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download resume
          </button>
        ) : (
          <span className="text-xs text-slate-400">No resume attached</span>
        )}
      </div>
    </div>
  );
}

export default ApplicantCard;
