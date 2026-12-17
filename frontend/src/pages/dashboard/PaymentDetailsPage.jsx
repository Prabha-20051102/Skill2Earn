import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, Flag } from 'lucide-react';
import api, { formatINR, formatDate } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';
import ReportModal from '../../components/common/ReportModal';

const PaymentDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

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

  if (loading) return <div className="card h-72 animate-pulse" />;
  if (!payment) return <div className="card p-8 text-center">Payment record not found.</div>;

  const amProvider = String(payment.provider?._id) === String(user?._id);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <Link to="/dashboard/payments" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slatetext hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Payments
        </Link>
        <button
          onClick={() => setReportOpen(true)}
          className="btn-secondary py-1.5 px-3 text-xs text-danger"
        >
          <Flag className="h-3.5 w-3.5" /> Report Payment Dispute
        </button>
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
            <p className="text-xs text-slatetext">Payment Confirmation Date</p>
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

        {payment.paymentMethodNote && (
          <div className="rounded-xl bg-emerald-50/70 p-4 text-xs text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            <p className="font-bold">Settlement Method: {payment.paymentMethodNote}</p>
            {payment.providerNote && <p className="mt-1">Note: {payment.providerNote}</p>}
          </div>
        )}

        <div>
          <h3 className="text-sm font-bold text-navy dark:text-white mb-3">Payment Status History</h3>
          <div className="space-y-2.5">
            {(payment.statusHistory || []).map((item, idx) => (
              <div key={idx} className="flex items-start justify-between rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className={`h-4 w-4 mt-0.5 ${item.status === 'Completed' ? 'text-accent' : 'text-pending'}`} />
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
            Payment status is a user-entered confirmation and is not independently verified proof of bank transfer.
          </span>
        </div>
      </div>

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
