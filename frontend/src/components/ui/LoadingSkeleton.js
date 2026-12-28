import React from 'react';

export function SkeletonBlock({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-slate-200/80 ${className}`} />;
}

export function CardListSkeleton({ count = 3 }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="surface-card p-6 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <SkeletonBlock className="h-5 w-48" />
            <SkeletonBlock className="h-6 w-20 rounded-full" />
          </div>
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-4 w-full" />
          <div className="flex gap-2 pt-1">
            <SkeletonBlock className="h-6 w-16" />
            <SkeletonBlock className="h-6 w-20" />
            <SkeletonBlock className="h-6 w-14" />
          </div>
        </div>
      ))}
    </div>
  );
}

const GRID_COLS_MAP = {
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5',
};

export function StatsRowSkeleton({ count = 4 }) {
  const colsClass = GRID_COLS_MAP[count] || 'lg:grid-cols-4';
  return (
    <div className={`grid grid-cols-2 ${colsClass} gap-4`} aria-busy="true" aria-label="Loading metrics">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="surface-card p-5 space-y-3">
          <SkeletonBlock className="h-4 w-24" />
          <SkeletonBlock className="h-8 w-14" />
        </div>
      ))}
    </div>
  );
}
