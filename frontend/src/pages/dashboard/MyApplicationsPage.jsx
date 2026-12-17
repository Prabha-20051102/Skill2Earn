import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, MessageSquare, Undo2 } from 'lucide-react';
import api, { formatINR, formatDate } from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { MatchBadge } from '../../components/common/SkillMatchCard';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';

const MyApplicationsPage = () => {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadApps = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications/my');
      setApplications(data.applications || []);
    } catch {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps();
  }, []);

  const handleWithdraw = async (id) => {
    try {
      await api.patch(`/applications/${id}/withdraw`);
      toast.success('Application withdrawn.');
      loadApps();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot withdraw application');
    }
  };

  const filtered =
    filterStatus === 'All'
      ? applications
      : applications.filter((a) => a.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">My Applications</h1>
          <p className="text-sm text-slatetext">Track all tasks you have applied for and their response status.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Accepted', 'Rejected', 'Withdrawn'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filterStatus === st
                  ? 'bg-primary text-white'
                  : 'border border-slate-200 bg-white text-slatetext hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card h-64 animate-pulse" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications found"
          description="Discover open tasks matching your skills and submit your first application."
          action={
            <Link to="/explore" className="btn-primary">
              Explore Tasks
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <div key={app._id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/tasks/${app.task?._id}`}
                    className="text-base font-bold text-navy hover:text-primary dark:text-white"
                  >
                    {app.task?.title || 'Task'}
                  </Link>
                  <StatusBadge status={app.status} size="xs" />
                  {app.matchScore > 0 && <MatchBadge score={app.matchScore} />}
                </div>
                <p className="text-xs text-slatetext">
                  Provider: <strong>{app.provider?.fullName}</strong> · {app.task?.location} · Proposed:{' '}
                  <strong>{formatINR(app.proposedBudget)}</strong> · Applied {formatDate(app.createdAt)}
                </p>
                <p className="text-sm text-navy/80 dark:text-slate-300 line-clamp-2">{app.message}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/dashboard/messages?peer=${app.provider?._id}`}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> Message
                </Link>
                {app.status === 'Pending' && (
                  <button
                    onClick={() => handleWithdraw(app._id)}
                    className="btn-secondary py-2 px-3 text-xs text-danger border-rose-200 hover:bg-rose-50"
                  >
                    <Undo2 className="h-3.5 w-3.5" /> Withdraw
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplicationsPage;
