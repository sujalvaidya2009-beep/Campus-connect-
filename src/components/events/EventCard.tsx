import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Calendar, MapPin } from 'lucide-react';
import { useBookmarks, useSound } from '../../app/providers/useAppContext';
import type { EventItem } from '../../data/types';
import { formatEventDate, formatVenue } from '../../lib/format';
import { EventPosterFallback } from './EventPosterFallback';

export function EventCard({ event }: { event: EventItem }) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { playClick, playHover } = useSound();
  const [imgFailed, setImgFailed] = useState(false);

  const bookmarked = isBookmarked(event.id);
  const showImage = Boolean(event.posterUrl) && !imgFailed;

  return (
    <article
      className="glass-panel card-interactive card-spotlight group relative flex h-full flex-col overflow-hidden rounded-card"
      onMouseEnter={playHover}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
      }}
    >
      <Link
        to={`/events/${event.slug}`}
        onClick={playClick}
        className="flex h-full flex-col rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-violet-accent"
        aria-label={`View details for ${event.title}`}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10">
          {showImage ? (
            <img
              src={event.posterUrl}
              alt={`${event.title} poster`}
              width={640}
              height={400}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
            />
          ) : (
            <EventPosterFallback category={event.category} compact />
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2 pr-12">
            <span className="inline-flex items-center rounded-pill border border-violet-accent/35 bg-violet-deep/25 px-3 py-1 text-xs font-medium text-ink">
              {event.category}
            </span>
          </div>

          <h3 className="mt-3 font-display text-xl font-semibold text-ink transition-colors group-hover:text-violet-accent">
            {event.title}
          </h3>

          <div className="mt-auto space-y-2 pt-4 text-sm text-muted">
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-violet-accent" aria-hidden="true" />
              <span>{formatEventDate(event.startAt)}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-violet-accent" aria-hidden="true" />
              <span>{formatVenue(event.venue)}</span>
            </p>
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={(eventClick) => {
          eventClick.stopPropagation();
          toggleBookmark(event.id, event.title);
        }}
        aria-pressed={bookmarked}
        aria-label={bookmarked ? `Remove bookmark for ${event.title}` : `Bookmark ${event.title}`}
        title={bookmarked ? 'Saved on this device' : 'Save on this device'}
        className={`absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-pill border transition-colors ${
          bookmarked
            ? 'border-violet-accent bg-violet-deep text-ink shadow-[0_0_16px_rgba(139,92,246,0.45)]'
            : 'border-white/20 bg-bg/75 text-ink hover:border-white/40 hover:bg-bg/90'
        }`}
      >
        <Bookmark
          className="h-4 w-4"
          fill={bookmarked ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      </button>
    </article>
  );
}
