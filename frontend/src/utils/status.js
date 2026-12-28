export const APPLICATION_STATUS_META = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  reviewed: {
    label: 'Reviewed',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  shortlisted: {
    label: 'Shortlisted',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const JOB_STATUS_META = {
  active: {
    label: 'Active',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  draft: {
    label: 'Draft',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  closed: {
    label: 'Closed',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export function getMatchScoreMeta(score = 0) {
  if (score >= 70) {
    return {
      label: 'Strong match',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      barClass: 'bg-emerald-500',
    };
  }
  if (score >= 50) {
    return {
      label: 'Moderate match',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      barClass: 'bg-amber-500',
    };
  }
  return {
    label: 'Low match',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
  };
}
