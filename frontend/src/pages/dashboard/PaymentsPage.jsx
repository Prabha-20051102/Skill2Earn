import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  CheckCircle2,
  Send,
  Search,
  Info,
  ExternalLink,
  ShieldAlert,
  Ban,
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

  // Provider "Mark Payment Sent" modal state
  const [sentTarget, setSentTarget] = useState(null);
  const [paymentMethodNote, setPaymentMethodNote] = useState('UPI Direct Transfer');
  const [providerNote, setProviderNote] = useState('');

  // Skill Provider "Confirm Payment Received" modal state
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [workerNote, setWorkerNote] = useState('');

  // Skill Provider "Report Non-Payment / Fraud" modal state
  const [fraudTarget, setFraudTarget] = useState(null);
  const [fraudDescription, setFraudDescription] = useState('');
  const [blockPosterNumber, setBlockPosterNumber] = useState(true);

  const [submitting, setSubmitting] = useState(false);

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

  const handleMarkSent = async () => {
    if (!sentTarget) return;
    setSubmitting(true);
    try {
      await api.patch(`/payments/${sentTarget._id}/mark-sent`, {
        paymentMethodNote,
        providerNote,
      });
      toast.success('Marked as sent. Waiting for the skill provider to confirm receipt.');
      setSentTarget(null);
      setProviderNote('');
      loadPayments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update payment status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWorkerConfirm = async () => {
    if (!confirmTarget) return;
    setSubmitting(true);
    try {
      await api.patch(`/payments/${confirmTarget._id}/confirm`, {
        workerNote,
      });
      toast.success('Payment confirmed as Completed!');
      setConfirmTarget(null);
      setWorkerNote('');
      loadPayments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm payment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportFraud = async () => {
    if (!fraudTarget) return;
    if (fraudDescription.trim().length < 10) {
      return toast.warning('Please enter at least 10 characters describing the non-payment or fraud.');
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/payments/${fraudTarget._id}/report-fraud`, {
        description: fraudDescription,
        blockPosterNumber,
      });
      toast.success(res.data.message);
      setFraudTarget(null);
      setFraudDescription('');
      loadPayments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to raise fraud issue');
    } finally {
      setSubmitting(false);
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
            Task Providers mark payment as sent; Skill Providers confirm final receipt or escalate non-payment fraud.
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

      {/* Explicit Policy Banner */}
      <div className="card border-indigo-100 bg-indigo-50/70 p-4 flex items-start gap-3 text-xs text-navy dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-slate-200">
        <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
        <span>
          <strong>Skill Provider Protection:</strong> Task Providers can mark payment as <em>Sent</em>, but only the{' '}
          <strong>Skill Provider</strong> can confirm final receipt (<em>Completed</em>). If a Task Provider claims payment without paying, click <strong>Report Fraud</strong> to alert Admins and block their number.
        </span>
      </div>

      {/* Worker Summary Cards */}
      {(view === 'worker' || view === 'all') && isSkillProvider && (
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slatetext">Skill Provider Earnings Summary</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Total Earnings (Confirmed)</p>
              <p className="mt-1.5 text-2xl font-extrabold text-accent">{formatINR(ws.totalEarnings)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Unconfirmed / Pending</p>
              <p className="mt-1.5 text-2xl font-extrabold text-pending">{formatINR(ws.pendingAmount)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Paid Tasks</p>
              <p className="mt-1.5 text-2xl font-extrabold text-navy dark:text-white">{ws.paidTasksCount || 0}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Awaiting Confirmation</p>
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
              <p className="text-xs font-semibold text-slatetext">Total Confirmed Paid</p>
              <p className="mt-1.5 text-2xl font-extrabold text-accent">{formatINR(ps.totalAmountPaid)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Pending / Unconfirmed</p>
              <p className="mt-1.5 text-2xl font-extrabold text-pending">{formatINR(ps.totalAmountPending)}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-semibold text-slatetext">Tasks Awaiting Settlement</p>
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
          <option value="Awaiting Worker Confirmation">Awaiting Worker Confirmation</option>
          <option value="Completed">Completed</option>
          <option value="Disputed">Disputed</option>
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
                  <th className="px-5 py-3.5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {payments.map((p) => {
                  const amProvider = String(p.provider?._id) === String(user._id);
                  const amWorker = String(p.worker?._id) === String(user._id);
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
                        <div className="inline-flex flex-wrap justify-end items-center gap-2">
                          <Link
                            to={`/dashboard/payments/${p._id}`}
                            className="btn-secondary py-1.5 px-2.5 text-xs"
                          >
                            Details <ExternalLink className="h-3 w-3" />
                          </Link>

                          {amProvider && ['Pending', 'Disputed'].includes(p.status) && (
                            <button
                              onClick={() => setSentTarget(p)}
                              className="btn-primary py-1.5 px-3 text-xs"
                            >
                              <Send className="h-3.5 w-3.5" /> Mark Payment Sent
                            </button>
                          )}

                          {amWorker && p.status !== 'Completed' && (
                            <>
                              <button
                                onClick={() => setConfirmTarget(p)}
                                className="btn-accent py-1.5 px-3 text-xs"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Received
                              </button>
                              {p.status !== 'Disputed' && (
                                <button
                                  onClick={() => {
                                    setFraudTarget(p);
                                    setFraudDescription(
                                      p.status === 'Awaiting Worker Confirmation'
                                        ? `Task poster marked ${formatINR(p.agreedAmount)} as sent, but I have not received the payment.`
                                        : ''
                                    );
                                    setBlockPosterNumber(true);
                                  }}
                                  className="btn-secondary py-1.5 px-3 text-xs text-danger border-rose-200 hover:bg-rose-50"
                                >
                                  <ShieldAlert className="h-3.5 w-3.5" /> Report Fraud
                                </button>
                              )}
                            </>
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

      {/* Provider Mark Sent Dialog */}
      <ConfirmDialog
        open={Boolean(sentTarget)}
        title="Mark Direct Payment as Sent"
        description={`Notify ${sentTarget?.worker?.fullName} that you paid ${formatINR(sentTarget?.agreedAmount)}. The status will remain unconfirmed until the skill provider confirms receipt.`}
        confirmText="Notify Skill Provider"
        variant="primary"
        loading={submitting}
        onConfirm={handleMarkSent}
        onCancel={() => setSentTarget(null)}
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
              Reference / Note (Optional)
            </label>
            <input
              type="text"
              value={providerNote}
              onChange={(e) => setProviderNote(e.target.value)}
              placeholder="e.g. Sent via UPI / Transaction ref"
              className="input-field"
            />
          </div>
        </div>
      </ConfirmDialog>

      {/* Skill Provider Confirm Receipt Dialog */}
      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Confirm Payment Received"
        description={`Confirm that you actually received ${formatINR(confirmTarget?.agreedAmount)} from ${confirmTarget?.provider?.fullName}. This will mark the payment as Completed.`}
        confirmText="Yes, Payment Received"
        variant="accent"
        loading={submitting}
        onConfirm={handleWorkerConfirm}
        onCancel={() => setConfirmTarget(null)}
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
            Confirmation Note (Optional)
          </label>
          <input
            type="text"
            value={workerNote}
            onChange={(e) => setWorkerNote(e.target.value)}
            placeholder="e.g. Received full amount via UPI"
            className="input-field"
          />
        </div>
      </ConfirmDialog>

      {/* Fraud / Non-Payment Escalation + Block Number Dialog */}
      <ConfirmDialog
        open={Boolean(fraudTarget)}
        title="Report Non-Payment Fraud & Block Number"
        description={`Raise an urgent fraud alert to Skill2Earn Administrators against ${fraudTarget?.provider?.fullName} (${fraudTarget?.provider?.phone || 'registered phone'}).`}
        confirmText="Submit Fraud Alert"
        variant="danger"
        loading={submitting}
        onConfirm={handleReportFraud}
        onCancel={() => setFraudTarget(null)}
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
              Describe what happened *
            </label>
            <textarea
              rows={3}
              value={fraudDescription}
              onChange={(e) => setFraudDescription(e.target.value)}
              placeholder="Explain if the task poster marked paid without paying or refused settlement..."
              className="input-field"
              required
            />
          </div>
          <label className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-900 cursor-pointer dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200">
            <input
              type="checkbox"
              checked={blockPosterNumber}
              onChange={(e) => setBlockPosterNumber(e.target.checked)}
              className="mt-0.5 rounded border-rose-300 text-danger focus:ring-danger"
            />
            <span>
              <strong className="inline-flex items-center gap-1">
                <Ban className="h-3.5 w-3.5" /> Block this task poster&apos;s number
              </strong>
              <span className="block text-[11px] opacity-90 mt-0.5">
                Immediately blocks them from messaging you and requests Admin to blacklist their phone number ({fraudTarget?.provider?.phone || 'hidden'}) platform-wide.
              </span>
            </span>
          </label>
        </div>
      </ConfirmDialog>
    </div>
  );
};

export default PaymentsPage;
