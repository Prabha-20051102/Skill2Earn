import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import api, { formatDate } from '../../services/api';

const AdminReviewsPage = () => {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api.get('/admin/reviews').then(({ data }) => setReviews(data.reviews || []));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Reviews & Feedback</h1>
        <p className="text-sm text-slatetext">Monitor completed-task ratings and written reviews across Skill2Earn.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slatetext dark:border-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-5 py-3.5 font-bold">Task</th>
                <th className="px-5 py-3.5 font-bold">Reviewer</th>
                <th className="px-5 py-3.5 font-bold">Reviewee</th>
                <th className="px-5 py-3.5 font-bold">Rating</th>
                <th className="px-5 py-3.5 font-bold">Comment</th>
                <th className="px-5 py-3.5 font-bold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {reviews.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4 font-semibold text-navy dark:text-white">{r.task?.title}</td>
                  <td className="px-5 py-4 text-xs">{r.reviewer?.fullName}</td>
                  <td className="px-5 py-4 text-xs">{r.reviewee?.fullName}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {r.rating}.0
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-slatetext max-w-md">{r.comment}</td>
                  <td className="px-5 py-4 text-xs text-slatetext">{formatDate(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReviewsPage;
