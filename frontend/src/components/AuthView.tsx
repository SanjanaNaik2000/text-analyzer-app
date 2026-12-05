import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL, ApiError } from '../lib/api';
import { DownloadZipButton } from './DownloadZipButton';

type AuthMode = 'login' | 'signup';

export const AuthView: React.FC = () => {
  const { isAuthenticated, loginUser, signupUser } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await loginUser(trimmedEmail, password);
      } else {
        await signupUser(trimmedEmail, password);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPasswordShort = password.length > 0 && password.length < 6;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Minimal Top Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <span className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-slate-900">
            Text Analyzer App
          </span>

          <div className="flex items-center gap-3">
            <DownloadZipButton label="Download Project ZIP" />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1100px] flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left Editorial Overview */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Combined AI analysis across ten structured passages.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600">
              Sign in or create an account to draft ten 150–250 word passages,
              run unified AI synthesis through your FastAPI backend, and revisit
              every past submission in one workspace.
            </p>

            <div className="mt-8 space-y-4 border-t border-slate-200 pt-6 text-sm text-slate-600">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium text-slate-900">
                  Passage length rule
                </span>
                <span className="font-mono text-xs text-slate-600 tabular-nums">
                  10 passages · 150–250 words each
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium text-slate-900">
                  Configured API endpoint
                </span>
                <span className="truncate font-mono text-xs text-slate-600">
                  {API_BASE_URL}
                </span>
              </div>
            </div>
          </div>

          {/* Right Auth Form Card */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="w-full rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`whitespace-nowrap rounded-md py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className={`whitespace-nowrap rounded-md py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    mode === 'signup'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={
                        mode === 'login' ? 'current-password' : 'new-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        isPasswordShort
                          ? 'border-amber-500 focus:border-amber-600 focus:ring-amber-600/20'
                          : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <p
                    className={`mt-1.5 text-xs ${
                      isPasswordShort ? 'text-amber-700' : 'text-slate-500'
                    }`}
                  >
                    {isPasswordShort
                      ? `Password requires ${6 - password.length} more character(s) (minimum 6).`
                      : 'Must be at least 6 characters.'}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {mode === 'login'
                      ? isSubmitting
                        ? 'Signing in...'
                        : 'Sign In'
                      : isSubmitting
                        ? 'Creating account...'
                        : 'Create Account'}
                  </span>
                </button>
              </form>

              <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
                {mode === 'login' ? (
                  <>
                    Need an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-semibold text-slate-900 underline-offset-2 hover:underline"
                    >
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-slate-900 underline-offset-2 hover:underline"
                    >
                      Log in
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
