import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useData, useToast } from '../app/providers/useAppContext';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Dialog } from '../components/ui/Dialog';
import { EmptyState } from '../components/ui/EmptyState';
import type { EventItem } from '../data/types';
import { formatEventDate } from '../lib/format';
import { AdminLayout } from './AdminLayout';

export default function AdminEventsListPage() {
  const { repository, refresh } = useData();
  const { pushToast } = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [interestCounts, setInterestCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [pendingDelete, setPendingDelete] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [list, counts] = await Promise.all([
        repository.listEvents({ includeDrafts: true }),
        repository.getInterestCounts().catch(() => ({})),
      ]);
      setEvents(list);
      setInterestCounts(counts);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load events.';
      setLoadError(message);
      pushToast(message, 'error');
    } finally {
      setLoading(false);
    }
  }, [repository, pushToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((event) => {
      if (statusFilter !== 'all' && event.status !== statusFilter) return false;
      if (q.length > 0) {
        const hay = `${event.title} ${event.category} ${event.venue ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, search, statusFilter]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await repository.deleteEvent(pendingDelete.id);
      await refresh();
      pushToast(`Deleted "${pendingDelete.title}".`, 'success');
      setPendingDelete(null);
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not delete event.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Events"
      subtitle="Create, edit, publish, and manage campus events."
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
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search events..."
            aria-label="Search admin events"
            className="glass-panel min-h-[44px] w-full rounded-pill pl-10 pr-4 text-sm text-ink placeholder:text-muted/75 focus:border-violet-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {(['all', 'published', 'draft'] as const).map((status) => (
            <Chip
              key={status}
              selected={statusFilter === status}
              onClick={() => setStatusFilter(status)}
            >
              {status === 'all' ? 'All' : status === 'published' ? 'Published' : 'Draft'}
            </Chip>
          ))}
        </div>
      </div>

      {loadError ? (
        <EmptyState
          title="Unable to load events"
          description={loadError}
          action={
            <Button variant="secondary" onClick={() => void load()}>
              Retry
            </Button>
          }
        />
      ) : loading ? (
        <div className="glass-panel rounded-card p-6 text-sm text-muted">Loading events...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching events"
          description="Try clearing your filter or create a new event."
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="glass-panel hidden overflow-hidden rounded-card lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Title</th>
                  <th className="px-4 py-3.5 font-medium">Category</th>
                  <th className="px-4 py-3.5 font-medium">Date</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 font-medium">Interested</th>
                  <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.map((event) => (
                  <tr key={event.id} className="hover:bg-white/[0.03]">
                    <td className="px-5 py-4 font-medium text-ink">
                      {event.title}
                      {event.featured ? (
                        <span className="ml-2 rounded-pill border border-violet-accent/40 bg-violet-deep/25 px-2 py-0.5 text-[11px] font-medium text-ink">
                          Featured
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-muted">{event.category}</td>
                    <td className="px-4 py-4 text-muted">{formatEventDate(event.startAt)}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-pill border px-2.5 py-0.5 text-xs font-medium ${
                          event.status === 'published'
                            ? 'border-violet-accent/40 bg-violet-deep/25 text-ink'
                            : 'border-white/15 bg-white/5 text-muted'
                        }`}
                      >
                        {event.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-muted">{interestCounts[event.id] ?? 0}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/admin/events/${event.id}`}
                          aria-label={`Edit ${event.title}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-white/15 bg-white/5 text-ink hover:border-violet-accent/60"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(event)}
                          aria-label={`Delete ${event.title}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-white/15 bg-white/5 text-muted hover:border-red-400/50 hover:text-red-200"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile / tablet stacked cards */}
          <div className="space-y-3 lg:hidden">
            {filtered.map((event) => (
              <div key={event.id} className="glass-panel rounded-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">{event.title}</h2>
                    <p className="mt-1 text-xs text-muted">
                      {event.category} · {formatEventDate(event.startAt)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-pill border px-2.5 py-0.5 text-xs font-medium ${
                      event.status === 'published'
                        ? 'border-violet-accent/40 bg-violet-deep/25 text-ink'
                        : 'border-white/15 bg-white/5 text-muted'
                    }`}
                  >
                    {event.status}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted">
                  Interested: {interestCounts[event.id] ?? 0}
                  {event.featured ? ' · Featured' : ''}
                </p>
                <div className="mt-4 flex gap-2">
                  <Link
                    to={`/admin/events/${event.id}`}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-pill border border-white/15 bg-white/5 text-sm font-medium text-ink"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(event)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-pill border border-white/15 bg-white/5 text-sm font-medium text-red-200"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Dialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete event?"
        description={
          pendingDelete
            ? `This will permanently remove "${pendingDelete.title}".`
            : undefined
        }
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={deleting}
            onClick={() => void handleConfirmDelete()}
          >
            Confirm delete
          </Button>
        </div>
      </Dialog>
    </AdminLayout>
  );
}
