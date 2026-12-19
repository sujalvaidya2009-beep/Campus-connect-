import { RefreshCw } from 'lucide-react';
import { useData } from '../app/providers/useAppContext';
import { ClubCard } from '../components/clubs/ClubCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';

export default function ClubsPage() {
  const { clubs, loading, error, refresh } = useData();

  return (
    <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
      <section className="section-pad">
        <div className="container-cc">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-violet-accent">
            Communities
          </p>
          <h1 className="text-section mt-2 font-display text-ink">Clubs</h1>
          <p className="mt-3 max-w-[60ch] text-base text-muted">
            Explore student clubs across MITAOE. Club categories are provisional and can be
            updated by administrators.
          </p>

          <div className="mt-10">
            {error ? (
              <EmptyState
                title="Unable to load clubs"
                description={error}
                action={
                  <Button
                    variant="secondary"
                    icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => void refresh()}
                  >
                    Retry
                  </Button>
                }
              />
            ) : loading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-56 rounded-card" />
                <Skeleton className="h-56 rounded-card" />
                <Skeleton className="h-56 rounded-card" />
              </div>
            ) : clubs.length === 0 ? (
              <EmptyState
                title="No clubs listed yet"
                description="Clubs added by campus administrators will appear here."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {clubs.map((club, index) => (
                  <ClubCard key={club.id} club={club} index={index} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
