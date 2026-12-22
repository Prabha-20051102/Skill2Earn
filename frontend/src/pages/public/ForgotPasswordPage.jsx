import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, Eye, EyeOff, RefreshCw } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ForgotPasswordPage = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendOtpRequest = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      toast.success(data.message);
      setStep(2);
      setCooldown(30);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send OTP to your email.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    await sendOtpRequest();
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      return toast.warning('Please enter the 6-digit OTP sent to your email.');
    }
    if (newPassword.length < 6) {
      return toast.warning('New password must be at least 6 characters.');
    }
    if (newPassword !== confirmPassword) {
      return toast.warning('Passwords do not match.');
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', {
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="card p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-navy dark:text-white">Reset Password</h1>
              <p className="text-xs text-slatetext">Email OTP password verification</p>
            </div>
          </div>

          {step === 1 ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                <Mail className="h-4 w-4" />
                {loading ? 'Sending OTP...' : 'Send 6-Digit OTP to Email'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs text-navy dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-slate-200">
                <p>
                  We sent a 6-digit OTP to <strong>{email}</strong>. Check your inbox (and spam folder). The code expires in 10 minutes.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtp('');
                  }}
                  className="mt-1 font-semibold text-primary hover:underline"
                >
                  Use a different email
                </button>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-navy dark:text-slate-200">6-Digit OTP</label>
                  <button
                    type="button"
                    disabled={cooldown > 0 || loading}
                    onClick={sendOtpRequest}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline disabled:opacity-50"
                  >
                    <RefreshCw className="h-3 w-3" />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="input-field text-center font-mono text-lg tracking-[0.4em]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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
                  Confirm New Password
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                {loading ? 'Verifying OTP...' : 'Verify OTP & Update Password'}
              </button>
            </form>
          )}

          <p className="text-center text-xs text-slatetext">
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
};

export default ForgotPasswordPage;
