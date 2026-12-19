import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useAdminAuth } from './adminAuthContext';
import { AdminGuard } from './AdminGuard';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Events', to: '/admin/events', icon: Calendar, exact: false },
  { label: 'Clubs', to: '/admin/clubs', icon: Users, exact: false },
];

export function AdminLayout({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { mode, email, profile, signOut } = useAdminAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  return (
    <AdminGuard>
      <div className="min-h-hero bg-transparent pt-[var(--nav-height)]">
        <div className="container-cc py-6 pb-28 md:py-10 md:pb-12">
          {mode === 'local' ? (
            <div
              role="note"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300/35 bg-amber-500/10 px-4 py-3 text-sm text-ink"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <p>Demo mode: changes are saved only in this browser and are not secure.</p>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Desktop sidebar */}
            <aside className="hidden md:col-span-3 md:block">
              <div className="glass-panel sticky top-[calc(var(--nav-height)+1.5rem)] rounded-card p-4">
                <p className="px-3 text-xs font-medium uppercase tracking-[0.2em] text-violet-accent">
                  Admin Console
                </p>
                {mode === 'supabase' && email ? (
                  <p className="mt-1 truncate px-3 text-xs text-muted" title={email}>
                    {email} ({profile?.role ?? 'user'})
                  </p>
                ) : (
                  <p className="mt-1 px-3 text-xs text-muted">Local browser mode</p>
                )}

                <nav aria-label="Admin navigation" className="mt-4 flex flex-col gap-1">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = item.exact
                      ? pathname === item.to
                      : pathname === item.to || pathname.startsWith(`${item.to}/`);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        aria-current={active ? 'page' : undefined}
                        className={`inline-flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                          active
                            ? 'border border-violet-accent/40 bg-violet-deep/30 text-ink'
                            : 'border border-transparent text-muted hover:bg-white/5 hover:text-ink'
                        }`}
                      >
                        <Icon className="h-4 w-4 text-violet-accent" aria-hidden="true" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>

                <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
                  <Link
                    to="/"
                    className="inline-flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-ink"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Public site</span>
                  </Link>
                  {mode === 'supabase' ? (
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="inline-flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-ink"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </aside>

            {/* Main content area */}
            <main id="main-content" tabIndex={-1} className="min-w-0 md:col-span-9">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-section font-display text-ink">{title}</h1>
                  {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
                </div>
                {action ? <div className="shrink-0">{action}</div> : null}
              </div>

              {children}
            </main>
          </div>
        </div>

        {/* Mobile bottom navigation bar */}
        <nav
          aria-label="Mobile admin navigation"
          className="glass-nav safe-pb fixed inset-x-0 bottom-0 z-40 border-b-0 border-t border-white/12 px-2 pt-2 md:hidden"
        >
          <div className="grid grid-cols-4 gap-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.to
                : pathname === item.to || pathname.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-colors ${
                    active ? 'bg-violet-deep/35 text-ink' : 'text-muted'
                  }`}
                >
                  <Icon className="h-4 w-4 text-violet-accent" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {mode === 'supabase' ? (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            ) : (
              <Link
                to="/"
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Site</span>
              </Link>
            )}
          </div>
        </nav>
      </div>
    </AdminGuard>
  );
}
