import React, { useState } from 'react';
import { Save, KeyRound } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';

const SettingsPage = () => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [accountForm, setAccountForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    location: user?.location || '',
    accountType: user?.accountType || 'skill_provider',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [savingAccount, setSavingAccount] = useState(false);

  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '' });
  const [savingPass, setSavingPass] = useState(false);

  const handleAccountSave = async (e) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      const fd = new FormData();
      Object.entries(accountForm).forEach(([k, v]) => fd.append(k, v));
      if (avatarFile) fd.append('avatar', avatarFile);
      await api.put('/auth/account', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refreshUser();
      toast.success('Account settings saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSavingAccount(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      await api.put('/auth/change-password', passForm);
      toast.success('Password changed successfully.');
      setPassForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-navy dark:text-white">Account Settings</h1>
        <p className="text-sm text-slatetext">Update your profile photo, contact details, role preferences, and password.</p>
      </div>

      <form onSubmit={handleAccountSave} className="card p-6 space-y-5">
        <h2 className="text-base font-bold text-navy dark:text-white">General Account</h2>
        <div className="flex items-center gap-4">
          <Avatar src={user?.avatarUrl} name={user?.fullName} size="lg" />
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy dark:text-slate-200">
              Update Profile Photo
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
              className="text-xs text-slatetext"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Full Name</label>
            <input
              type="text"
              value={accountForm.fullName}
              onChange={(e) => setAccountForm((f) => ({ ...f, fullName: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Phone</label>
            <input
              type="tel"
              value={accountForm.phone}
              onChange={(e) => setAccountForm((f) => ({ ...f, phone: e.target.value }))}
              className="input-field"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Location</label>
            <input
              type="text"
              value={accountForm.location}
              onChange={(e) => setAccountForm((f) => ({ ...f, location: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          {user?.role !== 'admin' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Account Type</label>
              <select
                value={accountForm.accountType}
                onChange={(e) => setAccountForm((f) => ({ ...f, accountType: e.target.value }))}
                className="input-field"
              >
                <option value="skill_provider">Skill Provider</option>
                <option value="task_provider">Task Provider</option>
                <option value="both">Both</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingAccount} className="btn-primary">
            <Save className="h-4 w-4" /> {savingAccount ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      <form onSubmit={handlePasswordChange} className="card p-6 space-y-4">
        <h2 className="text-base font-bold text-navy dark:text-white">Security & Password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passForm.currentPassword}
              onChange={(e) => setPassForm((f) => ({ ...f, currentPassword: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passForm.newPassword}
              onChange={(e) => setPassForm((f) => ({ ...f, newPassword: e.target.value }))}
              className="input-field"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={savingPass} className="btn-secondary">
            <KeyRound className="h-4 w-4" /> {savingPass ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
