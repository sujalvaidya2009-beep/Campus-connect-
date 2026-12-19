import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  ExternalLink,
  Heart,
  MapPin,
  RefreshCw,
  Share2,
} from 'lucide-react';
import { useBookmarks, useData, useSound, useToast } from '../app/providers/useAppContext';
import { EventCard } from '../components/events/EventCard';
import { EventPosterFallback } from '../components/events/EventPosterFallback';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { formatEventDateTime, formatVenue, isValidExternalUrl } from '../lib/format';

export default function EventDetailPage() {
  const { slug } = useParams();
  const { events, clubs, loading, error, refresh, interestedIds, toggleInterest } = useData();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { pushToast } = useToast();
  const { playClick } = useSound();
  const [imgFailed, setImgFailed] = useState(false);

  const event = useMemo(
    () => events.find((item) => item.slug === slug) ?? null,
    [events, slug],
  );

  const organizingClub = useMemo(() => {
    if (!event?.clubId) return null;
    return clubs.find((club) => club.id === event.clubId) ?? null;
  }, [clubs, event]);

  const relatedEvents = useMemo(() => {
    if (!event) return [];
    return events.filter((item) => item.id !== event.id).slice(0, 3);
  }, [events, event]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareUrl);
        pushToast('Link copied to clipboard.', 'success');
      } else {
        pushToast('Copy the URL from your browser address bar.', 'default');
      }
    } catch {
      pushToast('Could not copy link automatically.', 'error');
    }
  };

  if (loading) {
    return (
      <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
        <div className="container-cc section-pad">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="mt-6 aspect-[16/9] w-full rounded-card" />
          <Skeleton className="mt-8 h-10 w-2/3" />
          <Skeleton className="mt-4 h-5 w-1/3" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
        <div className="container-cc section-pad">
          <EmptyState
            title="Could not load event"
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

  if (!event) {
    return (
      <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
        <div className="container-cc section-pad">
          <EmptyState
            title="Event not found"
            description="This event may have been removed or is not currently published."
            action={
              <Link
                to="/events"
                className="btn-primary-gradient inline-flex min-h-[44px] items-center justify-center rounded-pill px-6 text-sm font-semibold text-ink"
              >
                Back to events
              </Link>
            }
          />
        </div>
      </main>
    );
  }

  const bookmarked = isBookmarked(event.id);
  const interested = interestedIds.includes(event.id);
  const hasRegistration = isValidExternalUrl(event.registrationUrl);
  const showImage = Boolean(event.posterUrl) && !imgFailed;
  // PLACEHOLDER: Empty description renders plain factual fallback text.
  const description = event.description?.trim() || event.summary?.trim() || 'Details coming soon.';

  return (
    <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
      <article className="section-pad">
        <div className="container-cc">
          <Link
            to="/events"
            onClick={playClick}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to events</span>
          </Link>

          <div className="mt-6 overflow-hidden rounded-card border border-white/12">
            <div className="aspect-[16/9] max-h-[520px] w-full">
              {showImage ? (
                <img
                  src={event.posterUrl}
                  alt={`${event.title} poster`}
                  width={1200}
                  height={675}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <EventPosterFallback category={event.category} title={event.title} />
              )}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-pill border border-violet-accent/40 bg-violet-deep/30 px-3 py-1 text-xs font-medium text-ink">
                  {event.category}
                </span>
                {event.featured ? (
                  <span className="inline-flex items-center rounded-pill border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-muted">
                    Featured
                  </span>
                ) : null}
              </div>

              <h1 className="text-section mt-4 font-display text-ink">{event.title}</h1>

              <div className="mt-6 space-y-3 text-base text-muted">
                <p className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 shrink-0 text-violet-accent" aria-hidden="true" />
                  <span>{formatEventDateTime(event.startAt, event.endAt)}</span>
                </p>
                <p className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 shrink-0 text-violet-accent" aria-hidden="true" />
                  <span>{formatVenue(event.venue)}</span>
                </p>
              </div>

              <section className="mt-8 border-t border-white/10 pt-8">
                <h2 className="font-display text-xl font-semibold text-ink">About this event</h2>
                <p className="mt-3 max-w-[68ch] whitespace-pre-line text-base leading-relaxed text-muted">
                  {description}
                </p>
              </section>

              {organizingClub ? (
                <section className="mt-8 border-t border-white/10 pt-8">
                  <h2 className="font-display text-xl font-semibold text-ink">Organizing club</h2>
                  <Link
                    to={`/clubs/${organizingClub.slug}`}
                    onClick={playClick}
                    className="glass-panel mt-3 inline-flex min-h-[48px] items-center gap-3 rounded-pill px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-violet-accent/50"
                  >
                    <span>{organizingClub.name}</span>
                    <span className="text-xs text-muted">{organizingClub.category}</span>
                  </Link>
                </section>
              ) : null}
            </div>

            <aside className="lg:col-span-4">
              <div className="glass-panel rounded-card p-6 lg:sticky lg:top-[calc(var(--nav-height)+1.5rem)]">
                <h2 className="font-display text-lg font-semibold text-ink">Actions</h2>

                <div className="mt-5 flex flex-col gap-3">
                  {hasRegistration ? (
                    <a
                      href={event.registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={playClick}
                      className="btn-primary-gradient inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-pill border border-white/15 px-6 text-sm font-semibold text-ink transition-transform duration-150 hover:scale-[1.02] active:scale-[0.97]"
                    >
                      <span>Register</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <Button variant="primary" size="lg" disabled className="w-full">
                      Registration opens soon
                    </Button>
                  )}

                  <Button
                    variant="secondary"
                    size="md"
                    aria-pressed={interested}
                    onClick={() => void toggleInterest(event.id)}
                    icon={
                      <Heart
                        className="h-4 w-4 text-violet-accent"
                        fill={interested ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    }
                    className="w-full"
                  >
                    {interested ? 'Interested' : 'Mark as interested'}
                  </Button>

                  <Button
                    variant="secondary"
                    size="md"
                    aria-pressed={bookmarked}
                    onClick={() => toggleBookmark(event.id, event.title)}
                    icon={
                      <Bookmark
                        className="h-4 w-4 text-violet-accent"
                        fill={bookmarked ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    }
                    className="w-full"
                  >
                    {bookmarked ? 'Bookmarked' : 'Bookmark event'}
                  </Button>

                  <p className="text-center text-xs text-muted">
                    Bookmarks are saved on this device only.
                  </p>

                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => void handleShare()}
                    icon={<Share2 className="h-4 w-4" aria-hidden="true" />}
                    className="w-full"
                  >
                    Share / copy link
                  </Button>
                </div>
              </div>
            </aside>
          </div>

          {relatedEvents.length > 0 ? (
            <section className="mt-16 border-t border-white/10 pt-12">
              <h2 className="font-display text-2xl font-semibold text-ink">Related events</h2>
              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedEvents.map((related) => (
                  <EventCard key={related.id} event={related} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </article>
    </main>
  );
}
