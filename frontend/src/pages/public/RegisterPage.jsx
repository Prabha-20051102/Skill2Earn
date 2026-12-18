import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, Briefcase, Wrench, Users, ShieldAlert, FileCheck2 } from 'lucide-react';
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
    termsAccepted: false,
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
    if (!form.termsAccepted) {
      return toast.warning('You must accept the Terms & Conditions before creating an account.');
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

  const roleAgreementTitle =
    form.accountType === 'task_provider'
      ? 'Task Poster (Provider) Terms & Conditions'
      : form.accountType === 'skill_provider'
      ? 'Skill Provider Terms & Conditions'
      : 'Task Poster & Skill Provider Terms & Conditions';

  return (
    <PublicLayout>
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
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

            {/* Mandatory Terms & Conditions Box for Both Task Poster and Skill Provider */}
            <div className="rounded-2xl border border-rose-200/80 bg-slate-50 p-4 space-y-3 dark:border-rose-900/50 dark:bg-slate-800/60">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-navy dark:text-white">
                  <FileCheck2 className="h-4 w-4 text-primary" />
                  {roleAgreementTitle}
                </span>
                <Link to="/terms" target="_blank" className="text-[11px] font-bold text-primary hover:underline">
                  Read Full Terms ↗
                </Link>
              </div>

              <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slatetext space-y-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <p className="flex items-start gap-1.5 font-semibold text-danger">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  Binding Legal &amp; Conduct Agreement (Applies to Both Task Posters &amp; Skill Providers):
                </p>
                <p>
                  <strong>1. Non-Payment &amp; Double (2×) Penalty Fee:</strong> If there is any payment issue or non-payment after task completion (including falsely confirming payment without paying), the person who has not paid is strictly liable to pay <strong>double (2×) the agreed task amount</strong> as penalty fees. Their phone number and account will be permanently blocked, and a <strong>police case will be filed</strong> against them.
                </p>
                <p>
                  <strong>2. Inappropriate Behaviour &amp; Police Case:</strong> Any inappropriate behaviour, harassment, threats, fraud, or misconduct by either a Task Poster or Skill Provider will result in immediate account/phone blocking and a <strong>formal police case being filed</strong>.
                </p>
                <p>
                  <strong>3. Acceptance of Legal Punishment:</strong> Both parties agree to cooperate fully with police and platform investigations and <strong>must consider, accept, and obey any legal penalty or punishment</strong> determined by law enforcement/courts.
                </p>
                <p>
                  <strong>4. Genuine Verification:</strong> Both Task Posters and Skill Providers must submit accurate identity documents (and authentic Proof of Work for Skill Providers) before publishing or applying for tasks.
                </p>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-navy dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.termsAccepted}
                  onChange={(e) => setForm((f) => ({ ...f, termsAccepted: e.target.checked }))}
                  className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary"
                  required
                />
                <span>
                  I accept the{' '}
                  <Link to="/terms" target="_blank" className="font-bold text-primary hover:underline">
                    Skill2Earn Terms &amp; Conditions
                  </Link>
                  , including the <strong>double (2×) payment penalty</strong> for non-payment, <strong>police case filing</strong> for payment fraud or inappropriate behaviour, and agree to obey the resulting legal punishment.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || !form.termsAccepted}
              className="btn-primary w-full py-3"
            >
              <UserPlus className="h-4 w-4" />
              {loading ? 'Creating Account...' : 'Accept Terms & Create Account'}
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
