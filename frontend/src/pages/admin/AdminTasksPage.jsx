import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, ExternalLink } from 'lucide-react';
import api, { formatINR, formatDate } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const AdminTasksPage = () => {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [removeTarget, setRemoveTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [removing, setRemoving] = useState(false);

  const loadTasks = useCallback(async () => {
    const params = new URLSearchParams();
    if (status !== 'All') params.set('status', status);
    if (search.trim()) params.set('search', search.trim());
    const { data } = await api.get(`/admin/tasks?${params.toString()}`);
    setTasks(data.tasks || []);
  }, [status, search]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleRemove = async () => {
    if (!reason.trim()) return toast.warning('Please enter a removal reason.');
    setRemoving(true);
    try {
      await api.patch(`/admin/tasks/${removeTarget._id}/remove`, { reason });
      toast.success('Task removed and provider notified.');
      setRemoveTarget(null);
      setReason('');
      loadTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Removal failed');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Task Management</h1>
        <p className="text-sm text-slatetext">Monitor all tasks across the platform and remove policy-violating listings.</p>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search task title, provider, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field w-52">
          <option value="All">All Statuses</option>
          {['Draft', 'Open', 'Applied', 'Assigned', 'In Progress', 'Awaiting Confirmation', 'Completed', 'Cancelled'].map(
            (s) => (
              <option key={s} value={s}>
                {s}
              </option>
            )
          )}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slatetext dark:border-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-5 py-3.5 font-bold">Task</th>
                <th className="px-5 py-3.5 font-bold">Provider</th>
                <th className="px-5 py-3.5 font-bold">Budget</th>
                <th className="px-5 py-3.5 font-bold">Status</th>
                <th className="px-5 py-3.5 font-bold">Created</th>
                <th className="px-5 py-3.5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {tasks.map((t) => (
                <tr key={t._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <p className="font-bold text-navy dark:text-white">{t.title}</p>
                    <p className="text-xs text-slatetext">
                      {t.category} · {t.location}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    <p className="font-semibold text-navy dark:text-slate-200">{t.provider?.fullName}</p>
                    <StatusBadge status={t.provider?.verificationStatus} size="xs" showIcon={false} />
                  </td>
                  <td className="px-5 py-4 font-bold text-navy dark:text-white">{formatINR(t.budget)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={t.status} size="xs" />
                    {t.removedByAdmin && <span className="ml-1 text-[10px] font-bold text-danger">REMOVED</span>}
                  </td>
                  <td className="px-5 py-4 text-xs text-slatetext">{formatDate(t.createdAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex gap-2">
                      <Link to={`/tasks/${t._id}`} className="btn-secondary py-1.5 px-2.5 text-xs">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      {!t.removedByAdmin && (
                        <button
                          onClick={() => {
                            setRemoveTarget(t);
                            setReason('');
                          }}
                          className="btn-secondary py-1.5 px-2.5 text-xs text-danger border-rose-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove Task Listing"
        description={`Remove "${removeTarget?.title}" from the marketplace?`}
        confirmText="Remove Task"
        variant="danger"
        loading={removing}
        onConfirm={handleRemove}
        onCancel={() => setRemoveTarget(null)}
      >
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for removal (required)..."
          className="input-field"
        />
      </ConfirmDialog>
    </div>
  );
};

export default AdminTasksPage;
