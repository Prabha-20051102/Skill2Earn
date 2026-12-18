import React from 'react';
import { ShieldCheck, Clock, AlertCircle, CheckCircle2, XCircle, Ban, Search } from 'lucide-react';

const STYLE_MAP = {
  // Task statuses
  Draft: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  Open: 'bg-indigo-50 text-primary border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  Applied: 'bg-violet-50 text-secondary border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
  Assigned: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  'Awaiting Confirmation': 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',

  // Verification / Application / Report / Payment statuses
  Pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  'Awaiting Worker Confirmation': 'bg-indigo-50 text-primary border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  Disputed: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  'Under Review': 'bg-indigo-50 text-primary border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  'Under Investigation': 'bg-indigo-50 text-primary border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  Suspended: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/80 dark:text-red-300 dark:border-red-800',
  Withdrawn: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  Dismissed: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  'Not Submitted': 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
};

const ICON_MAP = {
  Verified: ShieldCheck,
  Completed: CheckCircle2,
  Accepted: CheckCircle2,
  Resolved: CheckCircle2,
  Pending: Clock,
  'Under Review': Search,
  'Under Investigation': Search,
  Rejected: XCircle,
  Suspended: Ban,
  Cancelled: XCircle,
  'Awaiting Confirmation': AlertCircle,
  'Awaiting Worker Confirmation': Clock,
  Disputed: AlertCircle,
};

const StatusBadge = ({ status, showIcon = true, size = 'sm' }) => {
  const style =
    STYLE_MAP[status] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  const Icon = ICON_MAP[status];

  const pad = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${pad} ${style}`}>
      {showIcon && Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      {status}
    </span>
  );
};

export default StatusBadge;
