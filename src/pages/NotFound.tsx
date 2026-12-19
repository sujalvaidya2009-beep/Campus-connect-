import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-hero flex items-center justify-center bg-transparent px-6 pt-[var(--nav-height)]"
    >
      <div className="glass-panel max-w-md rounded-card p-8 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-violet-accent">404</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-ink">Page not found</h1>
        <p className="mt-3 text-sm text-muted">
          The page you are looking for does not exist or may have moved.
        </p>
        <Link
          to="/"
          className="btn-primary-gradient mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill border border-white/15 px-6 text-sm font-semibold text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
      </div>
    </main>
  );
}
