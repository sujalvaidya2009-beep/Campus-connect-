import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAdminAuth } from './adminAuthContext';

export function AdminGuard({ children }: { children: ReactNode }) {
  const { mode, loading, isAuthenticated, isAuthorized, authError, signOut } = useAdminAuth();
  const location = useLocation();

  if (mode === 'local') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <main id="main-content" className="min-h-hero flex items-center justify-center bg-bg pt-[var(--nav-height)]">
        <p className="text-sm text-muted">Verifying admin session...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (!isAuthorized) {
    return (
      <main id="main-content" className="min-h-hero flex items-center justify-center bg-bg px-6 pt-[var(--nav-height)]">
        <div className="glass-panel max-w-md rounded-card p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-violet-accent" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Access denied</h1>
          <p className="mt-2 text-sm text-muted">
            {authError ?? 'Your account is not authorized to manage campus content.'}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => void signOut()}
              className="btn-primary-gradient inline-flex min-h-[44px] items-center justify-center rounded-pill border border-white/15 px-6 text-sm font-semibold text-ink"
            >
              Sign out
            </button>
            <Link
              to="/"
              className="glass-panel inline-flex min-h-[44px] items-center justify-center rounded-pill border border-white/15 px-6 text-sm font-medium text-ink"
            >
              Public site
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
