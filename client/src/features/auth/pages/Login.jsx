import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/utils/error';
import PasswordInput from '@/components/ui/PasswordInput';

export default function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const navigate = useNavigate();
  const { login, user, loading: authLoading } = useAuth();

  if (authLoading) return null;
  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleLogin(e) {
    if (e) e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(email.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left branding panel — hidden on mobile */}
      <div className="hidden md:flex md:w-1/2 relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white flex-col justify-between p-12 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-16 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center font-bold text-lg backdrop-blur-sm">
              B
            </div>
            <span className="text-xl font-bold tracking-tight">BarakahPOS</span>
          </div>
        </div>

        <div className="relative z-10 space-y-4">
          <h2 className="text-3xl font-bold leading-snug">
            Manage your store<br />with confidence.
          </h2>
          <p className="text-blue-100 text-sm max-w-sm">
            Sales, inventory, customers and reports — all in one fast,
            reliable point of sale system built for your business.
          </p>
        </div>

        <p className="relative z-10 text-xs text-blue-200">
          © {new Date().getFullYear()} BarakahPOS. All rights reserved.
        </p>
      </div>

      {/* Right form panel */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-50 px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="md:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              B
            </div>
            <span className="text-lg font-bold text-gray-800">BarakahPOS</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 mb-1">Welcome back</h1>
          <p className="text-sm text-gray-500 mb-6">Sign in to your account to continue</p>

          {/* ISS-074: role="alert" for immediate screen reader announcement */}
          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="mb-4 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg border border-red-100"
            >
              {error}
            </div>
          )}

          {/* ISS-074: Real <form> element with onSubmit for native password manager integration */}
          <form onSubmit={handleLogin} className="space-y-4">
            <Field label="Email" htmlFor="login-email">
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                placeholder="admin@barakah.com"
                required
                autoFocus
              />
            </Field>

            <Field label="Password" htmlFor="login-password">
              <PasswordInput
                id="login-password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </Field>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors disabled:opacity-50 shadow-sm shadow-blue-200 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ISS-066: Programmatic association between label and input control via htmlFor
function Field({ label, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}
