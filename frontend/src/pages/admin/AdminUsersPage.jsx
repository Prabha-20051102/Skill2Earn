import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Ban, CheckCircle2, ExternalLink } from 'lucide-react';
import api, { formatDate } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const AdminUsersPage = () => {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [targetUser, setTargetUser] = useState(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (roleFilter !== 'All') params.set('role', roleFilter);
      if (statusFilter !== 'All') params.set('status', statusFilter);
      const { data } = await api.get(`/admin/users?${params.toString()}`);
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleSuspend = async () => {
    if (!targetUser) return;
    const willSuspend = !targetUser.isSuspended;
    if (willSuspend && !reason.trim()) {
      return toast.warning('Please enter a reason for suspension.');
    }
    setSaving(true);
    try {
      await api.patch(`/admin/users/${targetUser._id}/suspend`, {
        suspend: willSuspend,
        reason: reason.trim() || 'Reactivated by admin',
      });
      toast.success(willSuspend ? 'User suspended.' : 'User reactivated.');
      setTargetUser(null);
      setReason('');
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">User Management</h1>
        <p className="text-sm text-slatetext">Inspect registered accounts, filter by role, and manage account suspensions.</p>
      </div>

      <div className="card p-4 grid gap-3 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search name, email, phone, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field">
          <option value="All">All Roles</option>
          <option value="skill_provider">Skill Provider</option>
          <option value="task_provider">Task Provider</option>
          <option value="both">Both</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field">
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase text-slatetext dark:border-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-5 py-3.5 font-bold">User</th>
                <th className="px-5 py-3.5 font-bold">Contact & Location</th>
                <th className="px-5 py-3.5 font-bold">Role</th>
                <th className="px-5 py-3.5 font-bold">Verification</th>
                <th className="px-5 py-3.5 font-bold">Account Status</th>
                <th className="px-5 py-3.5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slatetext">Loading users...</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={u.avatarUrl} name={u.fullName} size="sm" />
                        <div>
                          <p className="font-bold text-navy dark:text-white">{u.fullName}</p>
                          <p className="text-[11px] text-slatetext">Joined {formatDate(u.createdAt)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <p className="font-medium text-navy dark:text-slate-200">{u.email}</p>
                      <p className="text-slatetext">{u.phone} · {u.location}</p>
                    </td>
                    <td className="px-5 py-4 text-xs capitalize font-semibold text-navy dark:text-slate-200">
                      {u.accountType.replace('_', ' ')}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={u.verificationStatus} size="xs" />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={u.isSuspended ? 'Suspended' : 'Verified'} showIcon={false} size="xs" />
                      {u.isSuspended && (
                        <span className="ml-1 text-[11px] text-danger font-semibold">Suspended</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link to={`/profile/${u._id}`} className="btn-secondary py-1.5 px-2.5 text-xs">
                          Profile <ExternalLink className="h-3 w-3" />
                        </Link>
                        <button
                          onClick={() => {
                            setTargetUser(u);
                            setReason('');
                          }}
                          className={`btn-secondary py-1.5 px-3 text-xs ${
                            u.isSuspended ? 'text-accent border-emerald-200' : 'text-danger border-rose-200'
                          }`}
                        >
                          {u.isSuspended ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Reactivate
                            </>
                          ) : (
                            <>
                              <Ban className="h-3.5 w-3.5" /> Suspend
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(targetUser)}
        title={targetUser?.isSuspended ? 'Reactivate User Account' : 'Suspend User Account'}
        description={
          targetUser?.isSuspended
            ? `Reactivate ${targetUser?.fullName}'s access to Skill2Earn?`
            : `Suspending ${targetUser?.fullName} will block login and task publishing.`
        }
        confirmText={targetUser?.isSuspended ? 'Reactivate' : 'Suspend Account'}
        variant={targetUser?.isSuspended ? 'accent' : 'danger'}
        loading={saving}
        onConfirm={handleToggleSuspend}
        onCancel={() => setTargetUser(null)}
      >
        {!targetUser?.isSuspended && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
              Suspension Reason *
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter clear moderation reason..."
              className="input-field"
              required
            />
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
};

export default AdminUsersPage;
