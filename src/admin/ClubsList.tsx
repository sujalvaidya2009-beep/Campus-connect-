import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useData, useToast } from '../app/providers/useAppContext';
import { ClubLogoTile } from '../components/clubs/ClubLogoTile';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { EmptyState } from '../components/ui/EmptyState';
import type { Club } from '../data/types';
import { AdminLayout } from './AdminLayout';

export default function AdminClubsListPage() {
  const { repository, refresh } = useData();
  const { pushToast } = useToast();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Club | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await repository.listClubs();
      setClubs(list);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load clubs.';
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
    if (!q) return clubs;
    return clubs.filter((club) => `${club.name} ${club.category}`.toLowerCase().includes(q));
  }, [clubs, search]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await repository.deleteClub(pendingDelete.id);
      await refresh();
      pushToast(`Deleted "${pendingDelete.name}".`, 'success');
      setPendingDelete(null);
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not delete club.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Clubs"
      subtitle="Add, edit, and organize student clubs."
      action={
        <Link
          to="/admin/clubs/new"
          className="btn-primary-gradient inline-flex min-h-[44px] items-center justify-center gap-2 rounded-pill border border-white/15 px-5 text-sm font-semibold text-ink"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New club</span>
        </Link>
      }
    >
      <div className="mb-5 relative w-full sm:max-w-xs">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search clubs..."
          aria-label="Search admin clubs"
          className="glass-panel min-h-[44px] w-full rounded-pill pl-10 pr-4 text-sm text-ink placeholder:text-muted/75 focus:border-violet-accent focus:outline-none"
        />
      </div>

      {loadError ? (
        <EmptyState
          title="Unable to load clubs"
          description={loadError}
          action={
            <Button variant="secondary" onClick={() => void load()}>
              Retry
            </Button>
          }
        />
      ) : loading ? (
        <div className="glass-panel rounded-card p-6 text-sm text-muted">Loading clubs...</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No matching clubs" description="Try another search or add a new club." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filtered.map((club, index) => (
            <div key={club.id} className="glass-panel flex flex-col gap-4 rounded-card p-5">
              <div className="flex items-center gap-3.5">
                <ClubLogoTile
                  name={club.name}
                  slug={club.slug}
                  logoUrl={club.logoUrl}
                  size="sm"
                  index={index}
                />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-base font-semibold text-ink">
                    {club.name}
                  </h2>
                  <p className="text-xs text-muted">{club.category}</p>
                </div>
              </div>

              <div className="mt-auto flex gap-2">
                <Link
                  to={`/admin/clubs/${club.id}`}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-pill border border-white/15 bg-white/5 text-sm font-medium text-ink hover:border-violet-accent/50"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setPendingDelete(club)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-pill border border-white/15 bg-white/5 text-sm font-medium text-red-200 hover:border-red-400/50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete club?"
        description={
          pendingDelete
            ? `This will remove "${pendingDelete.name}". Linked events will remain published without a club.`
            : undefined
        }
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            Cancel
          </Button>
          <Button variant="primary" loading={deleting} onClick={() => void handleConfirmDelete()}>
            Confirm delete
          </Button>
        </div>
      </Dialog>
    </AdminLayout>
  );
}
