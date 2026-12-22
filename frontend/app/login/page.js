'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { getErrorMessage } from '@/lib/api';
import { getCurrentAdmin, loginAdmin } from '@/services/authService';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        await getCurrentAdmin();
        if (active) router.replace('/dashboard');
      } catch {
        if (active) setCheckingSession(false);
      }
    }
    check();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginAdmin({ email: trimmedEmail, password });
      router.replace('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f5f1] p-4">
        <div className="medicore-card flex items-center gap-3 rounded-2xl px-5 py-3.5">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0d5248] border-t-transparent" />
          <span className="text-sm font-medium text-[#33443e]">
            Checking session...
          </span>
        </div>
      </div>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f5f1] p-4 sm:p-6">
      <div className="login-card-bg animate-panel grid w-full max-w-[440px] overflow-hidden rounded-[20px] border border-[#c7dbd0] shadow-[0_12px_32px_rgba(15,23,21,0.1)] sm:rounded-[24px] min-[800px]:max-w-[920px] min-[800px]:grid-cols-12 min-[800px]:border-[#e5e8e2] min-[800px]:shadow-[0_8px_30px_rgba(20,28,25,0.06)]">
        {/* Left brand panel matching MediCore lime-mint aesthetic */}
        <section className="medicore-insight hidden flex-col justify-between gap-6 p-7 min-[800px]:col-span-5 min-[800px]:flex lg:p-9">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-9 w-9" iconClassName="h-5 w-5" />
            <span className="text-[17px] font-bold tracking-tight text-[#141c19]">
              Doctor Tracker
            </span>
          </div>

          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 text-[11px] font-semibold text-[#0d5248]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0d5248]" />
              Administrator Portal
            </span>
            <h2 className="text-[23px] font-semibold leading-tight tracking-tight text-[#141c19] lg:text-[28px]">
              Manage doctors and patients in one place.
            </h2>
            <p className="text-[13px] leading-relaxed text-[#354b44] lg:text-[13.5px]">
              Keep doctor information, patient assignments, visit dates, and caseload summaries organized in one simple workspace.
            </p>
          </div>

          <p className="text-[12px] font-medium text-[#354b44]/85">
            Authorized administrators only
          </p>
        </section>

        {/* Right sign-in form */}
        <section className="flex flex-col justify-center p-6 sm:p-8 min-[800px]:col-span-7 lg:p-10">
          <div className="mb-7 flex items-center gap-2.5 min-[800px]:hidden">
            <BrandMark className="h-9 w-9" iconClassName="h-5 w-5" />
            <span className="text-[17px] font-bold tracking-tight text-[#141c19]">
              Doctor Tracker
            </span>
          </div>

          <h1 className="text-[24px] font-semibold tracking-tight text-[#141c19]">
            Sign in
          </h1>
          <p className="mt-1 text-[13.5px] text-[#33443e] min-[800px]:text-[#4b5c55]">
            Enter your administrator credentials to continue.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[13px] font-medium text-[#141c19]"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@doctortracker.local"
                  className="h-11 w-full rounded-xl border border-[#09473e]/15 bg-white/90 pl-10 pr-3.5 text-[14px] text-[#141c19] outline-none transition focus:border-[#0d5248] focus:bg-white min-[800px]:border-[#e5e8e2] min-[800px]:bg-[#f8f9f6]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[13px] font-medium text-[#141c19]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-[#09473e]/15 bg-white/90 pl-10 pr-11 text-[14px] text-[#141c19] outline-none transition focus:border-[#0d5248] focus:bg-white min-[800px]:border-[#e5e8e2] min-[800px]:bg-[#f8f9f6]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#33443e] hover:bg-[#ecefe9] hover:text-[#141c19]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0d5248] px-4 text-[14px] font-semibold text-white shadow-[0_2px_6px_rgba(13,82,72,0.2)] transition hover:bg-[#093e36] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
