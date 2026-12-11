import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useEventData } from '../../hooks/useEventData';

const AdminLoginPage = () => {
  const { isAuthenticated, login } = useAuth();
  const { event } = useEventData();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  usePageMeta('Admin Login — Marathon Management', 'Secure administrator login portal.');

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      await login(email.trim(), password);
      toast.success('Welcome back to the Marathon Admin Portal!');
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen poster-canvas flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-maroon-700 hover:text-maroon-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Public Website</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="glass-blush rounded-3xl p-7 sm:p-9 shadow-maroon-lg border border-maroon-200"
        >
          <div className="text-center mb-7">
            <div className="w-14 h-14 rounded-2xl bg-maroon-700 text-white flex items-center justify-center mx-auto mb-4 shadow-maroon-sm">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-maroon-600">
              {event?.eventName || 'MARATHON'}
            </span>
            <h1 className="font-display text-3xl font-bold text-maroon-950 mt-1">
              Admin Sign In
            </h1>
            <p className="text-xs sm:text-sm text-maroon-700/80 mt-1">
              Sign in to manage registrations, event settings, and analytics.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-700 font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-maroon-900 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-maroon-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.org"
                  className="w-full rounded-xl border border-maroon-200 bg-white/90 pl-10 pr-4 py-3 text-sm text-maroon-950 focus:outline-none focus:ring-2 focus:ring-maroon-200 focus:border-maroon-600"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-maroon-900 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-maroon-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-maroon-200 bg-white/90 pl-10 pr-11 py-3 text-sm text-maroon-950 focus:outline-none focus:ring-2 focus:ring-maroon-200 focus:border-maroon-600"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-maroon-400 hover:text-maroon-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3.5 rounded-xl bg-maroon-700 hover:bg-maroon-800 disabled:bg-maroon-400 text-white font-bold text-sm shadow-maroon-md flex items-center justify-center gap-2 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
