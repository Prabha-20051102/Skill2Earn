import React, { useEffect, useState, useCallback } from 'react';
import { Search, Info } from 'lucide-react';
import api, { formatINR, formatDate } from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';

const AdminPaymentsPage = () => {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');

  const loadPayments = useCallback(async () => {
    const params = new URLSearchParams();
    if (status !== 'All') params.set('status', status);
    if (search.trim()) params.set('search', search.trim());
    const res = await api.get(`/admin/payments?${params.toString()}`);
    setData(res.data);
  }, [status, search]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const s = data?.summary || {};
  const payments = data?.payments || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Payment Monitoring</h1>
        <p className="text-sm text-slatetext">
          Read-only oversight of direct provider-to-worker payment status records.
        </p>
      </div>

      <div className="card border-indigo-100 bg-indigo-50/70 p-4 flex items-start gap-3 text-xs text-navy dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-slate-200">
        <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
        <span>
          <strong>Security Policy:</strong> Admins monitor payment statuses and unusual delays, but cannot mark payments as Completed on behalf of a Task Provider.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs text-slatetext">Total Records</p>
          <p className="mt-1 text-2xl font-extrabold text-navy dark:text-white">{s.totalRecords || 0}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slatetext">Confirmed Paid Volume</p>
          <p className="mt-1 text-2xl font-extrabold text-accent">{formatINR(s.totalCompleted)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slatetext">Pending Volume</p>
          <p className="mt-1 text-2xl font-extrabold text-pending">{formatINR(s.totalPending)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slatetext">Overdue (&gt;14 Days)</p>
          <p className="mt-1 text-2xl font-extrabold text-danger">{s.overdueCount || 0}</p>
        </div>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search task, provider, or worker..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field w-56">
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Awaiting Worker Confirmation">Awaiting Worker Confirmation</option>
          <option value="Completed">Completed</option>
          <option value="Disputed">Disputed</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slatetext dark:border-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-5 py-3.5 font-bold">Task</th>
                <th className="px-5 py-3.5 font-bold">Provider</th>
                <th className="px-5 py-3.5 font-bold">Worker</th>
                <th className="px-5 py-3.5 font-bold">Amount</th>
                <th className="px-5 py-3.5 font-bold">Completed On</th>
                <th className="px-5 py-3.5 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {payments.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4 font-bold text-navy dark:text-white">{p.task?.title || 'Task'}</td>
                  <td className="px-5 py-4 text-xs text-navy dark:text-slate-200">{p.provider?.fullName}</td>
                  <td className="px-5 py-4 text-xs text-navy dark:text-slate-200">{p.worker?.fullName}</td>
                  <td className="px-5 py-4 font-extrabold">{formatINR(p.agreedAmount)}</td>
                  <td className="px-5 py-4 text-xs text-slatetext">{formatDate(p.taskCompletionDate)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={p.status} size="xs" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPaymentsPage;
