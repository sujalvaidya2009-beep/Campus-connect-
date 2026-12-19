import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, RefreshCw, Search, X } from 'lucide-react';
import { useBookmarks, useData, useSound } from '../app/providers/useAppContext';
import { EventCard } from '../components/events/EventCard';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { EventCardSkeleton } from '../components/ui/Skeleton';
import { filterAndSortEvents } from '../data/filtering';
import { EVENT_CATEGORIES, type Category, type EventTimeScope } from '../data/types';

const FILTER_CATEGORIES: readonly ('All' | Category)[] = ['All', ...EVENT_CATEGORIES];

function parseCategory(value: string | null): 'All' | Category {
  if (!value) return 'All';
  return (EVENT_CATEGORIES as readonly string[]).includes(value) ? (value as Category) : 'All';
}

function parseScope(value: string | null): EventTimeScope {
  if (value === 'past') return 'past';
  return 'upcoming';
}

export default function EventsPage() {
  const { events, clubs, loading, error, refresh } = useData();
  const { bookmarkIds } = useBookmarks();
  const { playClick } = useSound();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') ?? '';
  const selectedCategory = parseCategory(searchParams.get('category'));
  const scope = parseScope(searchParams.get('scope'));
  const savedOnly = searchParams.get('saved') === '1';

  const [inputValue, setInputValue] = useState(urlQuery);

  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  // Debounce search query updates to URL by 200 ms per Section 5.
  useEffect(() => {
    if (inputValue === urlQuery) return;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      const trimmed = inputValue.trim();
      if (trimmed.length > 0) {
        next.set('q', trimmed);
      } else {
        next.delete('q');
      }
      setSearchParams(next, { replace: true });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [inputValue, urlQuery, searchParams, setSearchParams]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value && value.length > 0) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setInputValue('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const filteredEvents = useMemo(
    () =>
      filterAndSortEvents(events, clubs, {
        query: urlQuery,
        category: selectedCategory,
        scope,
        savedOnly,
        bookmarkIds,
      }),
    [events, clubs, urlQuery, selectedCategory, scope, savedOnly, bookmarkIds],
  );

  const hasActiveFilters =
    urlQuery.trim().length > 0 || selectedCategory !== 'All' || scope !== 'upcoming' || savedOnly;

  return (
    <main id="main-content" tabIndex={-1} className="min-h-hero bg-transparent pt-[var(--nav-height)]">
      <section className="section-pad">
        <div className="container-cc">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-violet-accent">
              Campus Directory
            </p>
            <h1 className="text-section font-display text-ink">Events</h1>
            <p className="max-w-[60ch] text-base text-muted">
              Search and filter campus events by category, schedule, or saved items. Bookmarks are
              saved on this device only.
            </p>
          </div>

          {/* Search + Upcoming/Past + Saved toggle */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="Search title, venue, summary, or club"
                aria-label="Search events"
                className="glass-panel min-h-[48px] w-full rounded-pill pl-11 pr-11 text-sm text-ink placeholder:text-muted/80 focus:border-violet-accent focus:outline-none"
              />
              {inputValue.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setInputValue('');
                    updateParam('q', null);
                  }}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-pill text-muted transition-colors hover:bg-white/10 hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-pill border border-white/15 bg-white/5 p-1"
                role="group"
                aria-label="Event timeframe"
              >
                <button
                  type="button"
                  aria-pressed={scope === 'upcoming'}
                  onClick={() => {
                    playClick();
                    updateParam('scope', null);
                  }}
                  className={`min-h-[40px] rounded-pill px-4 text-sm font-medium transition-colors ${
                    scope === 'upcoming' ? 'bg-violet-deep text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  Upcoming
                </button>
                <button
                  type="button"
                  aria-pressed={scope === 'past'}
                  onClick={() => {
                    playClick();
                    updateParam('scope', 'past');
                  }}
                  className={`min-h-[40px] rounded-pill px-4 text-sm font-medium transition-colors ${
                    scope === 'past' ? 'bg-violet-deep text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  Past
                </button>
              </div>

              <Chip
                selected={savedOnly}
                onClick={() => updateParam('saved', savedOnly ? null : '1')}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={savedOnly ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>Saved ({bookmarkIds.length})</span>
                </span>
              </Chip>
            </div>
          </div>

          {/* Category filter chips */}
          <div
            className="chip-scroll-mask no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-2"
            role="group"
            aria-label="Event categories"
          >
            {FILTER_CATEGORIES.map((category) => (
              <Chip
                key={category}
                selected={selectedCategory === category}
                onClick={() => updateParam('category', category === 'All' ? null : category)}
              >
                {category}
              </Chip>
            ))}
          </div>

          {/* Results count & device-only note */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <p aria-live="polite">
              {loading
                ? 'Loading events...'
                : `${filteredEvents.length} ${filteredEvents.length === 1 ? 'event' : 'events'} found`}
            </p>
            {savedOnly ? <p className="text-xs text-muted">Saved on this device</p> : null}
          </div>

          {/* Event grid / states */}
          <div className="mt-6">
            {error ? (
              <EmptyState
                title="Could not load events"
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
                <EventCardSkeleton />
                <EventCardSkeleton />
                <EventCardSkeleton />
              </div>
            ) : filteredEvents.length === 0 ? (
              <EmptyState
                title={savedOnly ? 'No saved events yet' : 'No matching events'}
                description={
                  savedOnly
                    ? 'Bookmark any event to save it on this device for quick access later.'
                    : 'No published events match your current search and filters.'
                }
                action={
                  hasActiveFilters ? (
                    <Button variant="secondary" onClick={clearAllFilters}>
                      Clear filters
                    </Button>
                  ) : null
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
