import React from 'react';

export const CardSkeleton = ({ count = 3 }) => (
  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="card p-5 space-y-4 animate-pulse">
        <div className="flex justify-between">
          <div className="h-6 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2">
          <div className="h-3.5 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-3.5 w-5/6 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
        <div className="flex gap-2">
          <div className="h-6 w-16 rounded-lg bg-slate-100 dark:bg-slate-800" />
          <div className="h-6 w-20 rounded-lg bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div className="h-8 w-32 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-8 w-24 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="card p-5 space-y-3 animate-pulse">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-12 w-full rounded-xl bg-slate-100 dark:bg-slate-800" />
    ))}
  </div>
);
