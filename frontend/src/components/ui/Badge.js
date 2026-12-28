import React from 'react';

function Badge({ children, className = 'bg-slate-100 text-slate-700 border-slate-200' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
