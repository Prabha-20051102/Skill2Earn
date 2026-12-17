import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { formatINR, formatDate } from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { MatchBadge } from '../../components/common/SkillMatchCard';

const AdminApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState('All');

  useEffect(() => {
    const params = status !== 'All' ? `?status=${status}` : '';
    api.get(`/admin/applications${params}`).then(({ data }) => setApplications(data.applications || []));
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy dark:text-white">Application Monitoring</h1>
          <p className="text-sm text-slatetext">Inspect worker applications and skill match scores across tasks.</p>
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field w-44">
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
          <option value="Withdrawn">Withdrawn</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slatetext dark:border-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-5 py-3.5 font-bold">Task</th>
                <th className="px-5 py-3.5 font-bold">Applicant</th>
                <th className="px-5 py-3.5 font-bold">Provider</th>
                <th className="px-5 py-3.5 font-bold">Match Score</th>
                <th className="px-5 py-3.5 font-bold">Proposed</th>
                <th className="px-5 py-3.5 font-bold">Status</th>
                <th className="px-5 py-3.5 font-bold">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {applications.map((a) => (
                <tr key={a._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <Link to={`/tasks/${a.task?._id}`} className="font-bold text-primary hover:underline">
                      {a.task?.title || 'Task'}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-xs font-semibold text-navy dark:text-white">{a.worker?.fullName}</td>
                  <td className="px-5 py-4 text-xs text-slatetext">{a.provider?.fullName}</td>
                  <td className="px-5 py-4">
                    <MatchBadge score={a.matchScore || 0} />
                  </td>
                  <td className="px-5 py-4 font-bold">{formatINR(a.proposedBudget)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={a.status} size="xs" />
                  </td>
                  <td className="px-5 py-4 text-xs text-slatetext">{formatDate(a.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminApplicationsPage;
