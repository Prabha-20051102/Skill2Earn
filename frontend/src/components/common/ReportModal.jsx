import React, { useState } from 'react';
import { Flag, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const REPORT_CATEGORIES = [
  'Suspicious Task Poster',
  'Fake Task',
  'Inappropriate Behaviour',
  'Payment Dispute',
  'Misleading Information',
];

const ReportModal = ({ open, onClose, reportedUserId, relatedTaskId, relatedPaymentId, defaultCategory }) => {
  const toast = useToast();
  const [category, setCategory] = useState(defaultCategory || REPORT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (description.trim().length < 10) {
      toast.warning('Please enter at least 10 characters explaining the issue.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/reports', {
        reportedUserId,
        relatedTaskId,
        relatedPaymentId,
        category,
        description,
      });
      toast.success('Report submitted to Skill2Earn moderation team.');
      setDescription('');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-md p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-danger dark:bg-rose-950/60">
              <Flag className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-navy dark:text-white">Submit Safety Report</h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
              Reason Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
            >
              {REPORT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
              Details
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the suspicious activity, misleading details, or dispute clearly..."
              className="input-field"
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary bg-danger hover:bg-red-600">
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportModal;
