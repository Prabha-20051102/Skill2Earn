import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertOctagon, Info, ShieldCheck, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';

const AdminSuspiciousPage = () => {
  const [data, setData] = useState({ flaggedAccounts: [], note: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/suspicious')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Suspicious Account Detection</h1>
        <p className="text-sm text-slatetext">
          Rule-based risk signals highlighting accounts for manual admin inspection.
        </p>
      </div>

      <div className="card border-indigo-100 bg-indigo-50/70 p-4 flex items-start gap-3 text-xs text-navy dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-slate-200">
        <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
        <span>
          {data.note ||
            'Rule-based indicators flag accounts for admin review (multiple reports, duplicate task postings, removed tasks, high-frequency bursts, or overdue payments) without assuming guilt.'}
        </span>
      </div>

      {loading ? (
        <div className="card h-64 animate-pulse" />
      ) : data.flaggedAccounts?.length === 0 ? (
        <div className="card p-10 text-center space-y-2">
          <ShieldCheck className="mx-auto h-10 w-10 text-accent" />
          <p className="text-base font-bold text-navy dark:text-white">No Suspicious Activity Flagged</p>
          <p className="text-xs text-slatetext">All accounts currently meet normal rule-based thresholds.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.flaggedAccounts.map((item) => (
            <div key={item.user._id} className="card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Avatar src={item.user.avatarUrl} name={item.user.fullName} size="md" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-navy dark:text-white">{item.user.fullName}</h3>
                      <StatusBadge status={item.user.verificationStatus} size="xs" />
                    </div>
                    <p className="text-xs text-slatetext">
                      {item.user.email} · {item.user.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                      item.riskLevel === 'High'
                        ? 'bg-rose-100 text-danger'
                        : item.riskLevel === 'Medium'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <AlertOctagon className="h-3.5 w-3.5" />
                    {item.riskLevel} Risk (Score: {item.riskScore})
                  </span>
                  <Link to="/admin/users" className="btn-secondary py-1.5 px-3 text-xs">
                    Review in Users <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {item.indicators.map((ind, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <p className="font-bold text-navy dark:text-white">
                      {ind.rule} <span className="uppercase text-[10px] text-pending">({ind.severity})</span>
                    </p>
                    <p className="mt-0.5 text-slatetext dark:text-slate-300">{ind.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminSuspiciousPage;
