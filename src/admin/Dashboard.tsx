import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useData } from '../app/providers/useAppContext';
import { isPastEvent } from '../data/filtering';
import type { Club, EventItem } from '../data/types';
import { formatEventDate } from '../lib/format';
import { AdminLayout } from './AdminLayout';

export default function AdminDashboardPage() {
  const { repository } = useData();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [interestCounts, setInterestCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [evList, clubList, counts] = await Promise.all([
          repository.listEvents({ includeDrafts: true }),
          repository.listClubs(),
          repository.getInterestCounts().catch(() => ({})),
        ]);
        if (!active) return;
        setEvents(evList);
        setClubs(clubList);
        setInterestCounts(counts);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [repository]);

  const stats = useMemo(() => {
    const now = new Date();
    const upcomingCount = events.filter((e) => e.status === 'published' && !isPastEvent(e, now)).length;
    const draftCount = events.filter((e) => e.status === 'draft').length;
    return {
      totalClubs: clubs.length,
      totalEvents: events.length,
      upcomingEvents: upcomingCount,
      drafts: draftCount,
    };
  }, [events, clubs]);

  const recentEvents = useMemo(
    () =>
      [...events]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [events],
  );

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Overview of clubs, published events, drafts, and recent activity."
      action={
        <Link
          to="/admin/events/new"
          className="btn-primary-gradient inline-flex min-h-[44px] items-center justify-center gap-2 rounded-pill border border-white/15 px-5 text-sm font-semibold text-ink"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New event</span>
        </Link>
      }
    >
      {error ? (
        <div role="alert" className="glass-panel rounded-card border border-red-400/35 p-6 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-panel rounded-card p-5">
          <p className="font-display text-3xl font-bold text-ink">
            {loading ? '—' : stats.totalClubs}
          </p>
          <p className="mt-1 text-xs text-muted sm:text-sm">Total clubs</p>
        </div>
        <div className="glass-panel rounded-card p-5">
          <p className="font-display text-3xl font-bold text-ink">
            {loading ? '—' : stats.totalEvents}
          </p>
          <p className="mt-1 text-xs text-muted sm:text-sm">Total events</p>
        </div>
        <div className="glass-panel rounded-card p-5">
          <p className="font-display text-3xl font-bold text-ink">
            {loading ? '—' : stats.upcomingEvents}
          </p>
          <p className="mt-1 text-xs text-muted sm:text-sm">Upcoming events</p>
        </div>
        <div className="glass-panel rounded-card p-5">
          <p className="font-display text-3xl font-bold text-ink">
            {loading ? '—' : stats.drafts}
          </p>
          <p className="mt-1 text-xs text-muted sm:text-sm">Drafts</p>
        </div>
      </div>

      <section className="glass-panel mt-6 rounded-card p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-ink">Recent events</h2>
          <Link to="/admin/events" className="text-sm font-medium text-violet-accent hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-muted">Loading recent events...</p>
        ) : recentEvents.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No events created yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-white/10">
            {recentEvents.map((event) => (
              <div
                key={event.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    to={`/admin/events/${event.id}`}
                    className="font-medium text-ink hover:text-violet-accent"
                  >
                    {event.title}
                  </Link>
                  <p className="text-xs text-muted">
                    {event.category} · {formatEventDate(event.startAt)} · Interested:{' '}
                    {interestCounts[event.id] ?? 0}
                  </p>
                </div>

                <span
                  className={`inline-flex w-fit items-center rounded-pill border px-3 py-1 text-xs font-medium ${
                    event.status === 'published'
                      ? 'border-violet-accent/40 bg-violet-deep/25 text-ink'
                      : 'border-white/15 bg-white/5 text-muted'
                  }`}
                >
                  {event.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
