import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api, { formatINR } from '../../services/api';

const PIE_COLORS = ['#10B981', '#F59E0B', '#5145E5', '#EF4444', '#64748B'];

const AdminAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/analytics')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card h-96 animate-pulse" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Platform Analytics & Reports</h1>
        <p className="text-sm text-slatetext">
          Interactive visualization of user growth, tasks by category, verification outcomes, and payment records.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Registration & Task Posting Trends */}
        <div className="card p-6">
          <h2 className="text-base font-bold text-navy dark:text-white mb-1">
            User Registration & Task Activity Trends (6 Months)
          </h2>
          <p className="text-xs text-slatetext mb-4">Live monthly users, posted tasks, and completed tasks from MongoDB</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="users" name="Users" stroke="#5145E5" strokeWidth={2.5} />
                <Line type="monotone" dataKey="tasks" name="Tasks" stroke="#8B5CF6" strokeWidth={2.5} />
                <Line type="monotone" dataKey="completed" name="Completed" stroke="#10B981" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Popular Skill Categories */}
        <div className="card p-6">
          <h2 className="text-base font-bold text-navy dark:text-white mb-1">Popular Skill Categories</h2>
          <p className="text-xs text-slatetext mb-4">Live task distribution across all 8 platform categories</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.categoryDistribution || []} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Tasks" fill="#5145E5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Verification Approval & Rejection Statistics */}
        <div className="card p-6">
          <h2 className="text-base font-bold text-navy dark:text-white mb-1">
            Task Poster Verification Statistics
          </h2>
          <p className="text-xs text-slatetext mb-4">Breakdown by verification status</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.verificationStats || []}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ status, count }) => (count > 0 ? `${status}: ${count}` : '')}
                >
                  {(data?.verificationStats || []).map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending vs Completed Payment Records */}
        <div className="card p-6">
          <h2 className="text-base font-bold text-navy dark:text-white mb-1">
            Pending vs Completed Payment Records
          </h2>
          <p className="text-xs text-slatetext mb-4">Total tracked settlement volume in INR</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.paymentStats || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val, name) => [name === 'amount' ? formatINR(val) : val, name]} />
                <Legend />
                <Bar dataKey="amount" name="Amount (₹)" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
