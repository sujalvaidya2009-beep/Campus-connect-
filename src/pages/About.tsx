import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

// PLACEHOLDER: Plain factual About copy; contact details to be updated in admin settings.
export default function AboutPage() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
      <section className="section-pad">
        <div className="container-cc max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-violet-accent">
            About
          </p>
          <h1 className="text-section mt-2 font-display text-ink">
            About MITAOE CampusConnect
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted">
            CampusConnect is a central directory for events and student clubs at MIT Academy of
            Engineering, Alandi, Pune. It brings campus activities into one searchable, accessible
            place without clutter.
          </p>

          <div className="mt-10 space-y-6">
            <section className="glass-panel rounded-card p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-ink">
                What you can do here
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted sm:text-base">
                <li>Browse featured, upcoming, and past campus events.</li>
                <li>Search events by title, summary, venue, or organizing club.</li>
                <li>Filter events by category using shareable links.</li>
                <li>Explore student club profiles and automatically linked activities.</li>
              </ul>
            </section>

            <section className="glass-panel rounded-card p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-ink">
                How to bookmark and register
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Use the bookmark button on any event card or detail page to save it on this
                device. Bookmarks are stored locally in your browser and do not require an
                account. When an event provides an official registration link, the Register button
                opens it in a new tab; otherwise, registration is shown as opening soon.
              </p>
            </section>

            <section className="glass-panel rounded-card p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-ink">
                How clubs can add content
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Event listings, club descriptions, logos, and registration links are managed
                through the CampusConnect admin dashboard by authorized campus administrators.
              </p>
              {/* PLACEHOLDER: Replace with official campus contact channel when provided. */}
              <p className="mt-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-muted">
                Contact details: to be added by administrators.
              </p>
            </section>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/events"
              className="btn-primary-gradient inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill border border-white/15 px-6 text-sm font-semibold text-ink"
            >
              <span>Explore events</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/clubs"
              className="glass-panel inline-flex min-h-[48px] items-center justify-center rounded-pill border border-white/15 px-6 text-sm font-medium text-ink transition-colors hover:border-white/35"
            >
              Explore clubs
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
