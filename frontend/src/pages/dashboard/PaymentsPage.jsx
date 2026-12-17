import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  CheckCircle2,
  Clock,
  Search,
  Info,
  ExternalLink,
} from 'lucide-react';
import api, { formatINR, formatDate } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';

const PaymentsPage = ({ defaultView }) => {
  const { user, isTaskProvider, isSkillProvider } = useAuth();
  const toast = useToast();

  const initialView =
    defaultView || (isTaskProvider && !isSkillProvider ? 'provider' : isSkillProvider && !isTaskProvider ? 'worker' : 'all');

  const [view, setView] = useState(initialView);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [paymentMethodNote, setPaymentMethodNote] = useState('UPI Direct Transfer');
  const [providerNote, setProviderNote] = useState('');
  const [confirming, setConfirming] = useState(false);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (view) params.set('view', view);
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);

      const res = await api.get(`/payments?${params.toString()}`);
      setData(res.data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [view, statusFilter, search, fromDate, toDate]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleConfirmPayment = async () => {
    if (!confirmTarget) return;
    setConfirming(true);
    try {
      await api.patch(`/payments/${confirmTarget._id}/confirm`, {
        paymentMethodNote,
        providerNote,
      });
      toast.success('Payment marked as Completed. Worker has been notified.');
      setConfirmTarget(null);
      setProviderNote('');
      loadPayments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm payment');
    } finally {
      setConfirming(false);
    }
  };

  const ws = data?.workerSummary || {};
  const ps = data?.providerSummary || {};
  const payments = data?.payments || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">
            {defaultView === 'worker' ? 'My Earnings & Payment Tracking' : 'Payment Status Tracking'}
          </h1>
          <p className="text-sm text-slatetext">
            Track direct provider-to-worker payment confirmations after task completion.
          </p>
        </div>

        {!defaultView && isTaskProvider && isSkillProvider && (
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {[
              { id: 'all', label: 'All Records' },
              { id: 'worker', label: 'Worker Earnings' },
              { id: 'provider', label: 'Provider Outgoing' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setView(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  view === t.id ? 'bg-primary text-white' : 'text-slatetext'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Explicit Disclaimer */}
      <div className="card border-indigo-100 bg-indigo-50/70 p-4 flex items-start gap-3 text-xs text-navy dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-slate-200">
        <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
        <span>
          <strong>Direct Payment Tracking Notice:</strong> Skill2Earn tracks payment status without processing money through a payment gateway. Payment status is a user-entered confirmation and is not independently verified proof of bank transfer.
        </span>
      </div>

      {/* Worker Summary Cards */}
      {(view === 'worker' || view === 'all') && isSkillProvider && (
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slatetext">Skill Provider Earnings Summary</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Total Earnings (Completed)</p>
              <p className="mt-1.5 text-2xl font-extrabold text-accent">{formatINR(ws.totalEarnings)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Pending Payments</p>
              <p className="mt-1.5 text-2xl font-extrabold text-pending">{formatINR(ws.pendingAmount)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Paid Tasks</p>
              <p className="mt-1.5 text-2xl font-extrabold text-navy dark:text-white">{ws.paidTasksCount || 0}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Unpaid (Pending) Tasks</p>
              <p className="mt-1.5 text-2xl font-extrabold text-navy dark:text-white">{ws.unpaidTasksCount || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* Provider Summary Cards */}
      {(view === 'provider' || view === 'all') && isTaskProvider && (
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slatetext">Task Provider Payment Summary</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Total Amount Paid</p>
              <p className="mt-1.5 text-2xl font-extrabold text-accent">{formatINR(ps.totalAmountPaid)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Total Amount Pending</p>
              <p className="mt-1.5 text-2xl font-extrabold text-pending">{formatINR(ps.totalAmountPending)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Tasks Awaiting Payment</p>
              <p className="mt-1.5 text-2xl font-extrabold text-navy dark:text-white">{ps.tasksAwaitingPayment || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 grid gap-3 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by task ID, title, or person..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>
        <div className="flex gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="input-field text-xs"
            title="From completion date"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="input-field text-xs"
            title="To completion date"
          />
        </div>
      </div>

      {/* Payment History Table */}
      {loading ? (
        <div className="card h-64 animate-pulse" />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={IndianRupee}
          title="No payment records yet"
          description="Payment tracking records are automatically created when a task provider confirms task completion."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slatetext dark:border-slate-800 dark:bg-slate-900/70">
                <tr>
                  <th className="px-5 py-3.5 font-bold">Task</th>
                  <th className="px-5 py-3.5 font-bold">Provider / Worker</th>
                  <th className="px-5 py-3.5 font-bold">Amount</th>
                  <th className="px-5 py-3.5 font-bold">Completion Date</th>
                  <th className="px-5 py-3.5 font-bold">Status</th>
                  <th className="px-5 py-3.5 font-bold">Updated</th>
                  <th className="px-5 py-3.5 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {payments.map((p) => {
                  const amProvider = String(p.provider?._id) === String(user._id);
                  return (
                    <tr key={p._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-4">
                        <p className="font-bold text-navy dark:text-white">{p.task?.title || 'Completed Task'}</p>
                        <p className="text-[11px] font-mono text-slatetext">ID: {String(p.task?._id || p._id).slice(-8)}</p>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <p>
                          <span className="text-slatetext">Provider: </span>
                          <strong>{p.provider?.fullName}</strong>
                        </p>
                        <p>
                          <span className="text-slatetext">Worker: </span>
                          <strong>{p.worker?.fullName}</strong>
                        </p>
                      </td>
                      <td className="px-5 py-4 font-extrabold text-navy dark:text-white">
                        {formatINR(p.agreedAmount)}
                      </td>
                      <td className="px-5 py-4 text-xs text-slatetext">{formatDate(p.taskCompletionDate)}</td>
                      <td className="px-5 py-4">
                        <StatusBadge status={p.status} size="xs" />
                      </td>
                      <td className="px-5 py-4 text-xs text-slatetext">
                        {formatDate(p.paymentConfirmationDate || p.updatedAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/dashboard/payments/${p._id}`}
                            className="btn-secondary py-1.5 px-2.5 text-xs"
                          >
                            Details <ExternalLink className="h-3 w-3" />
                          </Link>
                          {amProvider && p.status === 'Pending' && (
                            <button
                              onClick={() => setConfirmTarget(p)}
                              className="btn-accent py-1.5 px-3 text-xs"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Confirm Direct Payment"
        description={`Confirm that you have directly paid ${formatINR(confirmTarget?.agreedAmount)} to ${confirmTarget?.worker?.fullName}.`}
        confirmText="Mark Payment Completed"
        variant="accent"
        loading={confirming}
        onConfirm={handleConfirmPayment}
        onCancel={() => setConfirmTarget(null)}
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
              Payment Method Used
            </label>
            <select
              value={paymentMethodNote}
              onChange={(e) => setPaymentMethodNote(e.target.value)}
              className="input-field"
            >
              <option value="UPI Direct Transfer">UPI Direct Transfer</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer (IMPS/NEFT)">Bank Transfer (IMPS/NEFT)</option>
              <option value="Other Direct Settlement">Other Direct Settlement</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
              Confirmation Note (Optional)
            </label>
            <input
              type="text"
              value={providerNote}
              onChange={(e) => setProviderNote(e.target.value)}
              placeholder="e.g. Paid via UPI after work sign-off"
              className="input-field"
            />
          </div>
        </div>
      </ConfirmDialog>
    </div>
  );
};

export default PaymentsPage;
