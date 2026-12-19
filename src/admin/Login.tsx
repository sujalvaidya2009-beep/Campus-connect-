import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAdminAuth } from './adminAuthContext';

export default function AdminLoginPage() {
  const { mode, loading, isAuthenticated, isAuthorized, authError, signIn } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const from =
    (location.state as { from?: string } | null)?.from ?? '/admin';

  if (mode === 'supabase' && !loading && isAuthenticated && isAuthorized) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLocalError(null);
    if (!email.trim() || !password) {
      setLocalError('Enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn(email, password);
      if (result.error) {
        setLocalError(result.error);
      } else {
        navigate(from, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-hero flex items-center justify-center bg-transparent px-4 pb-16 pt-[calc(var(--nav-height)+2rem)]"
    >
      <div className="w-full max-w-md">
        {mode === 'local' ? (
          <div
            role="note"
            className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-sm text-ink"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <p>Demo mode: changes are saved only in this browser and are not secure.</p>
          </div>
        ) : null}

        <div className="glass-panel rounded-card p-7 sm:p-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-accent/40 bg-violet-deep/25 text-violet-accent">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-semibold text-ink">
            CampusConnect Admin
          </h1>

          {mode === 'local' ? (
            <>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                You are running with the local browser adapter. No password is checked or stored in
                demo mode — edits only persist inside this browser.
              </p>
              <Link
                to="/admin"
                className="btn-primary-gradient mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-pill border border-white/15 px-6 text-sm font-semibold text-ink transition-transform hover:scale-[1.01] active:scale-[0.97]"
              >
                Open local admin dashboard
              </Link>
            </>
          ) : (
            <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-4">
              <p className="text-sm text-muted">
                Sign in with your Supabase administrator or club lead account.
              </p>

              <div>
                <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-ink">
                  Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink placeholder:text-muted/70 focus:border-violet-accent focus:outline-none"
                  placeholder="you@example.edu"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink placeholder:text-muted/70 focus:border-violet-accent focus:outline-none"
                  placeholder="Enter your password"
                />
              </div>

              {localError || authError ? (
                <p role="alert" className="rounded-xl border border-red-400/35 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {localError ?? authError}
                </p>
              ) : null}

              <Button type="submit" loading={submitting} size="lg" className="w-full">
                Sign in
              </Button>
            </form>
          )}

          <div className="mt-6 border-t border-white/10 pt-5">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to public site</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
