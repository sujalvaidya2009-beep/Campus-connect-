import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, RefreshCw } from 'lucide-react';
import { useData, useSound } from '../app/providers/useAppContext';
import { ClubCoverArtwork } from '../components/clubs/ClubCoverArtwork';
import { ClubLogoTile } from '../components/clubs/ClubLogoTile';
import { EventCard } from '../components/events/EventCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { splitClubActivities } from '../data/filtering';
import { isValidExternalUrl } from '../lib/format';

const SOCIAL_LABELS: ReadonlyArray<{
  key: 'instagram' | 'linkedin' | 'website' | 'github' | 'x' | 'youtube';
  label: string;
}> = [
  { key: 'website', label: 'Website' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'github', label: 'GitHub' },
  { key: 'x', label: 'X' },
  { key: 'youtube', label: 'YouTube' },
];

export default function ClubDetailPage() {
  const { slug } = useParams();
  const { clubs, events, loading, error, refresh } = useData();
  const { playClick } = useSound();

  const clubIndex = useMemo(
    () => clubs.findIndex((item) => item.slug === slug),
    [clubs, slug],
  );
  const club = clubIndex >= 0 ? clubs[clubIndex] ?? null : null;

  const activities = useMemo(() => {
    if (!club) return { upcoming: [], past: [] };
    return splitClubActivities(events, club.id);
  }, [events, club]);

  const socialEntries = useMemo(() => {
    if (!club) return [];
    return SOCIAL_LABELS.map((item) => ({
      ...item,
      url: club.socials[item.key],
    })).filter((item): item is { key: typeof item.key; label: string; url: string } =>
      isValidExternalUrl(item.url),
    );
  }, [club]);

  if (loading) {
    return (
      <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
        <div className="container-cc section-pad">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="mt-6 h-56 w-full rounded-card" />
          <Skeleton className="mt-8 h-10 w-1/2" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
        <div className="container-cc section-pad">
          <EmptyState
            title="Could not load club"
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
        </div>
      </main>
    );
  }

  if (!club) {
    return (
      <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
        <div className="container-cc section-pad">
          <EmptyState
            title="Club not found"
            description="We could not find a club matching this link."
            action={
              <Link
                to="/clubs"
                className="btn-primary-gradient inline-flex min-h-[44px] items-center justify-center rounded-pill px-6 text-sm font-semibold text-ink"
              >
                Back to clubs
              </Link>
            }
          />
        </div>
      </main>
    );
  }

  // PLACEHOLDER: Empty club description renders muted factual fallback copy.
  const description = club.description?.trim() || 'Description coming soon';

  return (
    <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
      <article className="section-pad">
        <div className="container-cc">
          <Link
            to="/clubs"
            onClick={playClick}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to clubs</span>
          </Link>

          <div className="glass-panel mt-6 overflow-hidden rounded-card">
            <div className="relative h-48 w-full overflow-hidden border-b border-white/10 sm:h-60">
              <ClubCoverArtwork
                name={club.name}
                slug={club.slug}
                coverUrl={club.coverUrl}
                index={clubIndex}
              />
            </div>

            <div className="p-6 sm:p-10">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <ClubLogoTile
                  name={club.name}
                  slug={club.slug}
                  logoUrl={club.logoUrl}
                  size="lg"
                  index={clubIndex}
                />
                <div>
                  <span className="inline-flex items-center rounded-pill border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-muted">
                    {club.category}
                  </span>
                  <h1 className="text-section mt-3 font-display text-ink">{club.name}</h1>
                </div>
              </div>

              <p className="mt-6 max-w-[68ch] text-base leading-relaxed text-muted">
                {description}
              </p>

              {socialEntries.length > 0 ? (
                <div className="mt-6 flex flex-wrap gap-2">
                  {socialEntries.map((social) => (
                    <a
                      key={social.key}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-pill border border-white/15 bg-white/5 px-4 text-sm font-medium text-ink transition-colors hover:border-violet-accent/50 hover:bg-white/10"
                    >
                      <span>{social.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-violet-accent" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {/* Upcoming activities computed automatically from linked events */}
          <section className="mt-12">
            <h2 className="font-display text-2xl font-semibold text-ink">Upcoming activities</h2>
            <div className="mt-5">
              {activities.upcoming.length === 0 ? (
                <EmptyState
                  title="No upcoming activities"
                  description="Events linked to this club will appear here automatically."
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {activities.upcoming.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Past activities computed automatically from linked events */}
          <section className="mt-12">
            <h2 className="font-display text-2xl font-semibold text-ink">Past activities</h2>
            <div className="mt-5">
              {activities.past.length === 0 ? (
                <EmptyState
                  title="No past activities"
                  description="Completed events linked to this club will appear here automatically."
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {activities.past.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </article>
    </main>
  );
}
