import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ForgotPasswordPage = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devToken, setDevToken] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message);
      if (data.devResetToken) {
        setDevToken(data.devResetToken);
        setToken(data.devResetToken);
      }
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not process request');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, newPassword });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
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
              <p className="text-xs text-slatetext">Secure token-based password recovery</p>
            </div>
          </div>

          {step === 1 ? (
            <form onSubmit={handleRequestReset} className="space-y-4">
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
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending...' : 'Generate Reset Token'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              {devToken && (
                <div className="rounded-xl bg-indigo-50 p-3 text-xs text-primary dark:bg-indigo-950/50">
                  Demo Reset Token (auto-filled): <code className="font-bold">{devToken}</code>
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">Reset Token</label>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy dark:text-slate-200">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Updating...' : 'Update Password'}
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
