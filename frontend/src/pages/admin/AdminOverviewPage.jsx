import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ShieldAlert,
  IndianRupee,
  Flag,
} from 'lucide-react';
import api, { formatRelativeTime } from '../../services/api';

const AdminOverviewPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card h-80 animate-pulse" />;

  const o = data?.overview || {};
  const cards = [
    { label: 'Total Users', value: o.totalUsers || 0, icon: Users, color: 'text-primary bg-indigo-50 dark:bg-indigo-950/60' },
    { label: 'Task Providers', value: o.totalTaskProviders || 0, icon: Briefcase, color: 'text-secondary bg-violet-50 dark:bg-violet-950/60' },
    { label: 'Skill Providers', value: o.totalSkillProviders || 0, icon: Users, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60' },
    { label: 'Published Tasks', value: o.totalPublishedTasks || 0, icon: Briefcase, color: 'text-primary bg-indigo-50 dark:bg-indigo-950/60' },
    { label: 'Active Tasks', value: o.activeTasks || 0, icon: Clock, color: 'text-pending bg-amber-50 dark:bg-amber-950/60' },
    { label: 'Completed Tasks', value: o.completedTasks || 0, icon: CheckCircle2, color: 'text-accent bg-emerald-50 dark:bg-emerald-950/60' },
    { label: 'Pending Verifications', value: o.pendingVerificationRequests || 0, icon: ShieldAlert, color: 'text-pending bg-amber-50 dark:bg-amber-950/60', to: '/admin/verifications' },
    { label: 'Verified Task Posters', value: o.verifiedTaskPosters || 0, icon: ShieldCheck, color: 'text-accent bg-emerald-50 dark:bg-emerald-950/60' },
    { label: 'Pending Payments', value: o.pendingPayments || 0, icon: IndianRupee, color: 'text-orange-600 bg-orange-50 dark:bg-orange-950/60', to: '/admin/payments' },
    { label: 'Reported Accounts', value: o.reportedAccounts || 0, icon: Flag, color: 'text-danger bg-rose-50 dark:bg-rose-950/60', to: '/admin/reports' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">Admin Operations Overview</h1>
          <p className="text-sm text-slatetext">Platform-wide verification, safety, task activity, and audit summary.</p>
        </div>
        <Link to="/admin/verifications" className="btn-primary">
          <ShieldCheck className="h-4 w-4" /> Review Verification Queue
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => {
          const Icon = c.icon;
          const inner = (
            <div className="card p-4 flex items-center justify-between hover:shadow-card-hover transition-shadow h-full">
              <div>
                <p className="text-[11px] font-semibold text-slatetext">{c.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-navy dark:text-white">{c.value}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
          return c.to ? (
            <Link key={c.label} to={c.to}>
              {inner}
            </Link>
          ) : (
            <div key={c.label}>{inner}</div>
          );
        })}
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="text-base font-bold text-navy dark:text-white">Recent Admin Audit Log</h2>
        {data?.recentAuditLogs?.length === 0 ? (
          <p className="text-sm text-slatetext">No admin actions recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recentAuditLogs.map((log) => (
              <div key={log._id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-primary">{log.action}</span> ·{' '}
                  <span className="text-navy dark:text-white font-semibold">
                    Admin: {log.adminId?.fullName || 'Admin'}
                  </span>
                  {log.targetUserId && (
                    <span className="text-slatetext"> → Target: {log.targetUserId.fullName}</span>
                  )}
                  {log.reason && <p className="mt-0.5 text-slatetext">Reason: {log.reason}</p>}
                </div>
                <span className="text-slatetext">{formatRelativeTime(log.timestamp)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOverviewPage;
