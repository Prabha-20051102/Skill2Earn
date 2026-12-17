import React, { useEffect, useState } from 'react';
import { Star, Send } from 'lucide-react';
import api, { formatDate } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';

const ReviewsPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState({ received: [], given: [], pendingReviewTasks: [] });
  const [selectedTask, setSelectedTask] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = async () => {
    try {
      const res = await api.get('/reviews/my');
      setData(res.data);
      if (res.data.pendingReviewTasks?.length && !selectedTask) {
        setSelectedTask(res.data.pendingReviewTasks[0]._id);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    setSubmitting(true);
    try {
      await api.post('/reviews', { taskId: selectedTask, rating, comment });
      toast.success('Review submitted! Average rating updated.');
      setComment('');
      setSelectedTask('');
      loadReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Ratings & Reviews</h1>
        <p className="text-sm text-slatetext">
          Your current reputation: <strong>{user?.averageRating ? `${user.averageRating.toFixed(1)} ★` : 'No ratings yet'}</strong> ({user?.reviewCount || 0} reviews)
        </p>
      </div>

      {/* Pending Review Submission */}
      {data.pendingReviewTasks?.length > 0 && (
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <h2 className="text-base font-bold text-navy dark:text-white">Leave a Review for Completed Work</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                Completed Task
              </label>
              <select
                value={selectedTask}
                onChange={(e) => setSelectedTask(e.target.value)}
                className="input-field"
                required
              >
                {data.pendingReviewTasks.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.title} ({String(t.provider._id) === String(user._id) ? `Worker: ${t.assignedWorker?.fullName}` : `Provider: ${t.provider?.fullName}`})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Star Rating</label>
              <div className="flex items-center gap-2 pt-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-bold text-navy dark:text-white">{rating}.0 / 5.0</span>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Written Feedback</label>
            <textarea
              rows={3}
              required
              minLength={5}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share communication quality, timeliness, and overall experience..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary">
            <Send className="h-4 w-4" /> {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-bold text-navy dark:text-white">
            Reviews Received ({data.received?.length || 0})
          </h2>
          {data.received?.length === 0 ? (
            <p className="text-sm text-slatetext">No reviews received yet.</p>
          ) : (
            <div className="space-y-3">
              {data.received.map((r) => (
                <div key={r._id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={r.reviewer?.avatarUrl} name={r.reviewer?.fullName} size="xs" />
                      <div>
                        <p className="text-xs font-bold text-navy dark:text-white">{r.reviewer?.fullName}</p>
                        <p className="text-[11px] text-slatetext">{r.task?.title}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {r.rating}.0
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slatetext dark:text-slate-300">{r.comment}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{formatDate(r.createdAt)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="text-base font-bold text-navy dark:text-white">
            Reviews Given ({data.given?.length || 0})
          </h2>
          {data.given?.length === 0 ? (
            <p className="text-sm text-slatetext">You haven&apos;t reviewed anyone yet.</p>
          ) : (
            <div className="space-y-3">
              {data.given.map((r) => (
                <div key={r._id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-navy dark:text-white">For {r.reviewee?.fullName}</p>
                      <p className="text-[11px] text-slatetext">{r.task?.title}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {r.rating}.0
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slatetext dark:text-slate-300">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewsPage;
