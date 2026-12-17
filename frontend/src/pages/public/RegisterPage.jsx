import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, Briefcase, Wrench, Users } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    accountType: searchParams.get('type') || 'skill_provider',
    password: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      return toast.warning('Please enter a valid email address.');
    }
    if (!/^[+]?[\d\s-]{10,15}$/.test(form.phone)) {
      return toast.warning('Please enter a valid 10-15 digit phone number.');
    }
    if (form.password.length < 6) {
      return toast.warning('Password must be at least 6 characters.');
    }
    if (form.password !== form.confirmPassword) {
      return toast.warning('Passwords do not match.');
    }

    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to Skill2Earn.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: 'skill_provider', label: 'Skill Provider', desc: 'Find local tasks & earn', icon: Wrench },
    { id: 'task_provider', label: 'Task Provider', desc: 'Post tasks & hire talent', icon: Briefcase },
    { id: 'both', label: 'Both', desc: 'Post tasks & work on tasks', icon: Users },
  ];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <div className="card p-7 sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-navy dark:text-white">Create Your Skill2Earn Account</h1>
            <p className="mt-1 text-sm text-slatetext dark:text-slate-400">
              Turn your skills and free time into verified local opportunities.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-navy dark:text-slate-200">
                Select Account Type
              </label>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {roles.map((r) => {
                  const Icon = r.icon;
                  const active = form.accountType === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, accountType: r.id }))}
                      className={`rounded-2xl border p-3 text-left transition-all ${
                        active
                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${active ? 'text-primary' : 'text-slate-400'}`} />
                      <p className="mt-1.5 text-xs font-bold text-navy dark:text-white">{r.label}</p>
                      <p className="text-[11px] text-slatetext">{r.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                  placeholder="e.g. Aarav Sharma"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Location</label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder="e.g. Hubli, Karnataka"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98450 12345"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    placeholder="Min 6 characters"
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-2.5 text-slate-400"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                  Confirm Password
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                  placeholder="Re-enter password"
                  className="input-field"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              <UserPlus className="h-4 w-4" />
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slatetext dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
};

export default RegisterPage;
