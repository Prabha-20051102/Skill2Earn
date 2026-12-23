import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Briefcase,
  FileText,
  IndianRupee,
  Clock,
  Star,
  PlusSquare,
  Compass,
  ShieldAlert,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api, { formatINR, formatRelativeTime } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import { MatchBadge } from '../../components/common/SkillMatchCard';

const DashboardOverview = () => {
  const { user, isTaskProvider, isSkillProvider, isVerifiedProvider } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-28 bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
        <div className="card h-72 bg-slate-100 dark:bg-slate-800" />
      </div>
    );
  }

  const m = data?.metrics || {};
  const isProviderOnly = isTaskProvider && !isSkillProvider;
  const chartDataKey = isProviderOnly ? 'spending' : 'earnings';

  const stats = [
    { label: 'Total Completed Tasks', value: m.totalCompletedTasks || 0, icon: CheckCircle2, color: 'text-accent bg-emerald-50 dark:bg-emerald-950/60' },
    { label: isProviderOnly ? 'Active Posted Tasks' : 'Active Tasks', value: m.activeTasksCount || 0, icon: Briefcase, color: 'text-primary bg-indigo-50 dark:bg-indigo-950/60' },
    {
      label: isProviderOnly ? 'Incoming Applications' : 'Pending Applications',
      value: m.pendingApplicationsCount || 0,
      icon: FileText,
      color: 'text-secondary bg-violet-50 dark:bg-violet-950/60',
    },
    isProviderOnly
      ? { label: 'Total Amount Paid', value: formatINR(m.totalPaid || 0), icon: IndianRupee, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' }
      : { label: 'Total Earnings', value: formatINR(m.totalEarnings || 0), icon: IndianRupee, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' },
    { label: 'Pending Payments', value: formatINR(m.pendingPaymentsAmount || 0), icon: Clock, color: 'text-pending bg-amber-50 dark:bg-amber-950/60' },
    {
      label: 'Average Rating',
      value: m.averageRating ? `${m.averageRating.toFixed(1)} ★ (${m.reviewCount})` : 'New',
      icon: Star,
      color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/60',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">
            Welcome back, {user?.fullName?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slatetext dark:text-slate-400">
            Here is your real-time activity across Skill2Earn.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {isSkillProvider && (
            <Link to="/explore" className="btn-secondary">
              <Compass className="h-4 w-4" /> Explore Tasks
            </Link>
          )}
          {isTaskProvider && (
            <Link to="/dashboard/post-task" className="btn-primary">
              <PlusSquare className="h-4 w-4" /> Post a Task
            </Link>
          )}
        </div>
      </div>

      {/* Verification Gate Banner for Unverified Accounts */}
      {!isVerifiedProvider && (
        <div className="card border-amber-200 bg-amber-50/80 p-5 flex flex-wrap items-center justify-between gap-4 dark:border-amber-900/60 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-6 w-6 shrink-0 text-pending mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-navy dark:text-white">
                Account Verification: {user?.verificationStatus}
              </h3>
              <p className="text-xs text-slatetext dark:text-slate-300">
                {user?.accountType === 'skill_provider'
                  ? 'Your skill provider verification is pending. Submit your identity and proof of work to unlock applying for tasks.'
                  : user?.accountType === 'both'
                  ? 'Your verification is pending. Submit your identity and proof of work to publish tasks and apply for work.'
                  : 'Your account verification is pending. Complete verification to publish your task on Skill2Earn (you can still save task drafts anytime).'}
              </p>
            </div>
          </div>
          <Link to="/dashboard/verification" className="btn-primary bg-pending hover:bg-amber-600">
            Complete Verification
          </Link>
        </div>
      )}

      {/* 6 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slatetext dark:text-slate-400">{s.label}</p>
                <p className="mt-1.5 text-2xl font-extrabold text-navy dark:text-white">{s.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${s.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Performance Chart */}
        <div className="card p-6 lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-navy dark:text-white">
                {isProviderOnly ? 'Payments Paid & Task Activity (6 Months)' : 'Earnings & Task Activity (6 Months)'}
              </h2>
              <p className="text-xs text-slatetext">
                {isProviderOnly
                  ? 'Based on your completed posted tasks and confirmed outgoing payments'
                  : 'Based on your completed tasks and confirmed payment records'}
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.performanceChart || []}>
                <defs>
                  <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5145E5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#5145E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'earnings' || name === 'spending' ? formatINR(value) : value,
                    name === 'spending' ? 'Amount Paid' : name === 'earnings' ? 'Earnings' : 'Completed Tasks',
                  ]}
                />
                <Area type="monotone" dataKey={chartDataKey} stroke="#5145E5" strokeWidth={2.5} fill="url(#earnGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Work */}
        <div className="card p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy dark:text-white">Upcoming & Active Work</h2>
            <Link to="/dashboard/work" className="text-xs font-semibold text-primary hover:underline">
              View All
            </Link>
          </div>
          {data?.upcomingWork?.length === 0 ? (
            <p className="text-sm text-slatetext py-6 text-center">No active assigned tasks right now.</p>
          ) : (
            <div className="space-y-3">
              {data?.upcomingWork?.map((t) => (
                <Link
                  key={t._id}
                  to={`/tasks/${t._id}`}
                  className="block rounded-xl border border-slate-100 p-3.5 transition-colors hover:border-primary/40 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-navy dark:text-white">{t.title}</span>
                    <StatusBadge status={t.status} size="xs" />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-slatetext">
                    <span>{t.roleInTask === 'worker' ? 'Assigned to You' : 'Posted by You'}</span>
                    <span className="font-bold text-navy dark:text-slate-200">{formatINR(t.budget)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommended Tasks & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        {isSkillProvider && (
          <div className="card p-6 lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-navy dark:text-white">
                <Sparkles className="h-4 w-4 text-primary" /> Recommended Tasks For Your Skills
              </h2>
              <Link to="/explore?sort=best_match" className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1">
                See More <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {(data?.recommendedTasks || []).map((t) => (
                <Link
                  key={t._id}
                  to={`/tasks/${t._id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5 hover:border-primary/40 dark:border-slate-800"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-navy dark:text-white">{t.title}</p>
                    <p className="text-xs text-slatetext">
                      {t.location} · {t.estimatedDuration} · {formatINR(t.budget)}
                    </p>
                  </div>
                  {t.match && <MatchBadge score={t.match.overallScore} tier={t.match.tier} />}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className={`card p-6 space-y-4 ${isSkillProvider ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy dark:text-white">Recent Activities</h2>
            <Link to="/dashboard/notifications" className="text-xs font-semibold text-primary hover:underline">
              All Notifications
            </Link>
          </div>
          {data?.recentActivities?.length === 0 ? (
            <p className="text-sm text-slatetext py-6 text-center">No recent notifications.</p>
          ) : (
            <div className="space-y-3">
              {(data?.recentActivities || []).slice(0, 5).map((act) => (
                <Link
                  key={act._id}
                  to={act.link || '/dashboard/notifications'}
                  className="block rounded-xl bg-slate-50/70 p-3 text-xs hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800"
                >
                  <div className="flex justify-between gap-2">
                    <span className="font-bold text-navy dark:text-white">{act.title}</span>
                    <span className="text-slatetext shrink-0">{formatRelativeTime(act.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 text-slatetext dark:text-slate-300">{act.message}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
