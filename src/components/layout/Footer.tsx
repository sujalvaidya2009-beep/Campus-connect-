import { Link } from 'react-router-dom';

// PLACEHOLDER: Plain factual footer copy; editable in future CMS settings.
export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-bg/95 backdrop-blur-sm">
      <div className="container-cc py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Link to="/" className="font-display text-lg font-semibold tracking-tight text-ink">
              Campus<span className="text-violet-accent">Connect</span>
            </Link>
            <p className="mt-2 max-w-sm text-sm text-muted">
              MIT Academy of Engineering, Alandi (D), Pune, Maharashtra.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center text-muted transition-colors hover:text-ink"
            >
              Home
            </Link>
            <Link
              to="/events"
              className="inline-flex min-h-[44px] items-center text-muted transition-colors hover:text-ink"
            >
              Events
            </Link>
            <Link
              to="/clubs"
              className="inline-flex min-h-[44px] items-center text-muted transition-colors hover:text-ink"
            >
              Clubs
            </Link>
            <Link
              to="/about"
              className="inline-flex min-h-[44px] items-center text-muted transition-colors hover:text-ink"
            >
              About
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} MITAOE CampusConnect. Event and club information is
            managed by campus administrators.
          </p>
          <Link
            to="/admin/login"
            className="inline-flex min-h-[44px] items-center text-muted transition-colors hover:text-ink sm:min-h-0"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
