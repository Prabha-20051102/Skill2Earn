import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, Flag, Send, ShieldAlert, Ban } from 'lucide-react';
import api, { formatINR, formatDate } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ReportModal from '../../components/common/ReportModal';

const PaymentDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

  const [sentOpen, setSentOpen] = useState(false);
  const [paymentMethodNote, setPaymentMethodNote] = useState('UPI Direct Transfer');
  const [providerNote, setProviderNote] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [workerNote, setWorkerNote] = useState('');

  const [fraudOpen, setFraudOpen] = useState(false);
  const [fraudDescription, setFraudDescription] = useState('');
  const [blockPosterNumber, setBlockPosterNumber] = useState(true);

  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get(`/payments/${id}`)
      .then(({ data }) => setPayment(data.payment))
      .catch(() => toast.error('Could not load payment details'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleMarkSent = async () => {
    setSubmitting(true);
    try {
      await api.patch(`/payments/${id}/mark-sent`, { paymentMethodNote, providerNote });
      toast.success('Marked as sent. Waiting for skill provider confirmation.');
      setSentOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWorkerConfirm = async () => {
    setSubmitting(true);
    try {
      await api.patch(`/payments/${id}/confirm`, { workerNote });
      toast.success('Payment confirmed as Completed!');
      setConfirmOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Confirmation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFraudSubmit = async () => {
    if (fraudDescription.trim().length < 10) {
      return toast.warning('Please enter at least 10 characters explaining the non-payment issue.');
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/payments/${id}/report-fraud`, {
        description: fraudDescription,
        blockPosterNumber,
      });
      toast.success(res.data.message);
      setFraudOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit fraud report');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="card h-72 animate-pulse" />;
  if (!payment) return <div className="card p-8 text-center">Payment record not found.</div>;

  const amProvider = String(payment.provider?._id) === String(user?._id);
  const amWorker = String(payment.worker?._id) === String(user?._id);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/dashboard/payments" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slatetext hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Payments
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {amProvider && ['Pending', 'Disputed'].includes(payment.status) && (
            <button onClick={() => setSentOpen(true)} className="btn-primary py-1.5 px-3 text-xs">
              <Send className="h-3.5 w-3.5" /> Mark Payment Sent
            </button>
          )}
          {amWorker && payment.status !== 'Completed' && (
            <>
              <button onClick={() => setConfirmOpen(true)} className="btn-accent py-1.5 px-3 text-xs">
                <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Payment Received
              </button>
              {payment.status !== 'Disputed' && (
                <button
                  onClick={() => {
                    setFraudDescription(
                      payment.status === 'Awaiting Worker Confirmation'
                        ? `Task poster marked ${formatINR(payment.agreedAmount)} as sent, but payment was not received.`
                        : ''
                    );
                    setFraudOpen(true);
                  }}
                  className="btn-secondary py-1.5 px-3 text-xs text-danger border-rose-200"
                >
                  <ShieldAlert className="h-3.5 w-3.5" /> Report Fraud &amp; Block Number
                </button>
              )}
            </>
          )}
          <button
            onClick={() => setReportOpen(true)}
            className="btn-secondary py-1.5 px-3 text-xs text-danger"
          >
            <Flag className="h-3.5 w-3.5" /> Report Dispute
          </button>
        </div>
      </div>

      <div className="card p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-mono text-slatetext">Payment Record #{payment._id}</p>
            <h1 className="mt-1 text-xl font-extrabold text-navy dark:text-white">
              {payment.task?.title}
            </h1>
          </div>
          <StatusBadge status={payment.status} />
        </div>

        {payment.isDisputed && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-900 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
            <p className="font-bold">Dispute / Fraud Alert Active</p>
            <p className="mt-1">{payment.disputeReason}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <div>
            <p className="text-xs text-slatetext">Agreed Amount</p>
            <p className="mt-1 text-2xl font-extrabold text-navy dark:text-white">{formatINR(payment.agreedAmount)}</p>
          </div>
          <div>
            <p className="text-xs text-slatetext">Task Completion Date</p>
            <p className="mt-1 text-sm font-bold text-navy dark:text-white">{formatDate(payment.taskCompletionDate)}</p>
          </div>
          <div>
            <p className="text-xs text-slatetext">Worker Confirmation Date</p>
            <p className="mt-1 text-sm font-bold text-navy dark:text-white">
              {formatDate(payment.paymentConfirmationDate)}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-sm">
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs font-bold uppercase text-slatetext">Task Provider</p>
            <p className="mt-1 font-bold text-navy dark:text-white">{payment.provider?.fullName}</p>
            <p className="text-xs text-slatetext">{payment.provider?.email} · {payment.provider?.location}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-xs font-bold uppercase text-slatetext">Skill Provider (Worker)</p>
            <p className="mt-1 font-bold text-navy dark:text-white">{payment.worker?.fullName}</p>
            <p className="text-xs text-slatetext">{payment.worker?.email} · {payment.worker?.location}</p>
          </div>
        </div>

        {(payment.paymentMethodNote || payment.workerNote) && (
          <div className="rounded-xl bg-emerald-50/70 p-4 text-xs text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200 space-y-1">
            {payment.paymentMethodNote && <p className="font-bold">Settlement Method: {payment.paymentMethodNote}</p>}
            {payment.providerNote && <p>Provider Note: {payment.providerNote}</p>}
            {payment.workerNote && <p>Skill Provider Note: {payment.workerNote}</p>}
          </div>
        )}

        <div>
          <h3 className="text-sm font-bold text-navy dark:text-white mb-3">Payment Status History</h3>
          <div className="space-y-2.5">
            {(payment.statusHistory || []).map((item, idx) => (
              <div key={idx} className="flex items-start justify-between rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className={`h-4 w-4 mt-0.5 ${item.status === 'Completed' ? 'text-accent' : item.status === 'Disputed' ? 'text-danger' : 'text-pending'}`} />
                  <div>
                    <p className="font-bold text-navy dark:text-white">{item.status}</p>
                    <p className="text-slatetext">{item.note}</p>
                  </div>
                </div>
                <span className="text-slatetext">{formatDate(item.changedAt)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slatetext dark:bg-slate-800/40">
          <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
          <span>
            Final payment completion is confirmed by the Skill Provider upon receipt. Fraudulent non-payment claims trigger admin investigation and phone number blocking.
          </span>
        </div>
      </div>

      <ConfirmDialog
        open={sentOpen}
        title="Mark Direct Payment as Sent"
        description={`Notify ${payment.worker?.fullName} that you paid ${formatINR(payment.agreedAmount)}.`}
        confirmText="Notify Skill Provider"
        loading={submitting}
        onConfirm={handleMarkSent}
        onCancel={() => setSentOpen(false)}
      >
        <div className="space-y-3">
          <select
            value={paymentMethodNote}
            onChange={(e) => setPaymentMethodNote(e.target.value)}
            className="input-field"
          >
            <option value="UPI Direct Transfer">UPI Direct Transfer</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer (IMPS/NEFT)">Bank Transfer (IMPS/NEFT)</option>
          </select>
          <input
            type="text"
            value={providerNote}
            onChange={(e) => setProviderNote(e.target.value)}
            placeholder="Payment reference / note (optional)"
            className="input-field"
          />
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Payment Received"
        description={`Confirm that you received ${formatINR(payment.agreedAmount)} from ${payment.provider?.fullName}.`}
        confirmText="Yes, Payment Received"
        variant="accent"
        loading={submitting}
        onConfirm={handleWorkerConfirm}
        onCancel={() => setConfirmOpen(false)}
      >
        <input
          type="text"
          value={workerNote}
          onChange={(e) => setWorkerNote(e.target.value)}
          placeholder="Optional note (e.g. Received via UPI)"
          className="input-field"
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={fraudOpen}
        title="Report Non-Payment Fraud & Block Number"
        description={`Escalate this payment issue to Administrators against ${payment.provider?.fullName}.`}
        confirmText="Submit Fraud Alert"
        variant="danger"
        loading={submitting}
        onConfirm={handleFraudSubmit}
        onCancel={() => setFraudOpen(false)}
      >
        <div className="space-y-3">
          <textarea
            rows={3}
            value={fraudDescription}
            onChange={(e) => setFraudDescription(e.target.value)}
            placeholder="Describe the non-payment or false payment confirmation..."
            className="input-field"
          />
          <label className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-900 cursor-pointer dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
            <input
              type="checkbox"
              checked={blockPosterNumber}
              onChange={(e) => setBlockPosterNumber(e.target.checked)}
              className="mt-0.5 rounded border-rose-300 text-danger"
            />
            <span>
              <strong className="inline-flex items-center gap-1">
                <Ban className="h-3.5 w-3.5" /> Block this task poster&apos;s phone number
              </strong>
              <span className="block text-[11px] opacity-90 mt-0.5">
                Blocks them from contacting you and requests Admin to ban their phone number platform-wide.
              </span>
            </span>
          </label>
        </div>
      </ConfirmDialog>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        reportedUserId={amProvider ? payment.worker?._id : payment.provider?._id}
        relatedTaskId={payment.task?._id}
        relatedPaymentId={payment._id}
        defaultCategory="Payment Dispute"
      />
    </div>
  );
};

export default PaymentDetailsPage;
