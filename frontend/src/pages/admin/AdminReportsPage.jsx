import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { formatDate } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';

const AdminReportsPage = () => {
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeReport, setActiveReport] = useState(null);
  const [form, setForm] = useState({ status: 'Under Investigation', adminRemarks: '', resolutionNotes: '' });
  const [saving, setSaving] = useState(false);

  const loadReports = useCallback(async () => {
    const params = statusFilter !== 'All' ? `?status=${statusFilter}` : '';
    const { data } = await api.get(`/admin/reports${params}`);
    setReports(data.reports || []);
  }, [statusFilter]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!activeReport) return;
    setSaving(true);
    try {
      await api.patch(`/admin/reports/${activeReport._id}`, form);
      toast.success('Report updated.');
      setActiveReport(null);
      loadReports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">Reports & Disputes</h1>
          <p className="text-sm text-slatetext">Investigate user reports, payment disputes, and misleading tasks.</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-48">
          <option value="All">All Reports</option>
          <option value="Open">Open</option>
          <option value="Under Investigation">Under Investigation</option>
          <option value="Resolved">Resolved</option>
          <option value="Dismissed">Dismissed</option>
        </select>
      </div>

      <div className="space-y-4">
        {reports.map((r) => (
          <div key={r._id} className="card p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-danger dark:bg-rose-950/60">
                    {r.category}
                  </span>
                  <StatusBadge status={r.status} size="xs" />
                </div>
                <p className="mt-2 text-sm text-navy dark:text-slate-200">{r.description}</p>
                <p className="mt-1 text-xs text-slatetext">
                  Reporter: <strong>{r.reporter?.fullName}</strong>
                  {r.reportedUser && (
                    <>
                      {' '}
                      · Reported User:{' '}
                      <Link to={`/profile/${r.reportedUser._id}`} className="font-semibold text-primary hover:underline">
                        {r.reportedUser.fullName}
                      </Link>
                    </>
                  )}
                  {r.relatedTask && (
                    <>
                      {' '}
                      · Task:{' '}
                      <Link to={`/tasks/${r.relatedTask._id}`} className="font-semibold text-primary hover:underline">
                        {r.relatedTask.title}
                      </Link>
                    </>
                  )}
                  {' '}· {formatDate(r.createdAt)}
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveReport(r);
                  setForm({
                    status: r.status,
                    adminRemarks: r.adminRemarks || '',
                    resolutionNotes: r.resolutionNotes || '',
                  });
                }}
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                Manage Report
              </button>
            </div>
            {(r.adminRemarks || r.resolutionNotes) && (
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slatetext dark:bg-slate-800/60">
                {r.adminRemarks && <p><strong>Remarks:</strong> {r.adminRemarks}</p>}
                {r.resolutionNotes && <p><strong>Resolution:</strong> {r.resolutionNotes}</p>}
              </div>
            )}
          </div>
        ))}
      </div>

      {activeReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <form onSubmit={handleUpdate} className="card w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-navy dark:text-white">Update Report & Dispute</h3>
            <div>
              <label className="mb-1 block text-xs font-semibold">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="input-field"
              >
                <option value="Open">Open</option>
                <option value="Under Investigation">Under Investigation</option>
                <option value="Resolved">Resolved</option>
                <option value="Dismissed">Dismissed</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Admin Remarks</label>
              <input
                type="text"
                value={form.adminRemarks}
                onChange={(e) => setForm((f) => ({ ...f, adminRemarks: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Resolution Notes</label>
              <textarea
                rows={3}
                value={form.resolutionNotes}
                onChange={(e) => setForm((f) => ({ ...f, resolutionNotes: e.target.value }))}
                className="input-field"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActiveReport(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Decision'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;
