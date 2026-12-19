import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calendar } from 'lucide-react';
import { VIEWPORT_REVEAL } from '../../animations/easing';
import {
  cardStaggerContainer,
  cardStaggerItem,
  revealReducedVariants,
  revealVariants,
} from '../../animations/variants';
import { useSound } from '../../app/providers/useAppContext';
import { filterAndSortEvents } from '../../data/filtering';
import { EVENT_CATEGORIES, type Category, type Club, type EventItem } from '../../data/types';
import { EventCard } from '../events/EventCard';
import { Chip } from '../ui/Chip';
import { EmptyState } from '../ui/EmptyState';
import { EventCardSkeleton } from '../ui/Skeleton';

const FILTER_OPTIONS: readonly ('All' | Category)[] = ['All', ...EVENT_CATEGORIES];

export function UpcomingEventsSection({
  events,
  clubs,
  loading,
}: {
  events: readonly EventItem[];
  clubs: readonly Club[];
  loading: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const reducedMotion = useReducedMotion();
  const { playClick } = useSound();

  const visibleEvents = useMemo(() => {
    const filtered = filterAndSortEvents(events, clubs, {
      category: selectedCategory,
      scope: 'upcoming',
    });
    return filtered.slice(0, 6);
  }, [events, clubs, selectedCategory]);

  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="section-pad section-tech-grid border-t border-white/10 bg-bg"
    >
      <div className="container-cc">
        <motion.div
          variants={reducedMotion ? revealReducedVariants : revealVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_REVEAL}
          className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-violet-accent">
              Discover
            </p>
            <h2 id="events-heading" className="text-section mt-2 font-display text-ink">
              Upcoming events
            </h2>
          </div>

          <Link
            to="/events"
            onClick={playClick}
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-violet-accent"
          >
            <span>View all events</span>
            <ArrowRight
              className="h-4 w-4 text-violet-accent transition-transform duration-200 group-hover:translate-x-[3px]"
              aria-hidden="true"
            />
          </Link>
        </motion.div>

        <div
          className="chip-scroll-mask no-scrollbar mt-7 flex items-center gap-2 overflow-x-auto pb-2"
          role="group"
          aria-label="Filter upcoming events by category"
        >
          {FILTER_OPTIONS.map((category) => (
            <Chip
              key={category}
              selected={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Chip>
          ))}
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <EventCardSkeleton />
              <EventCardSkeleton />
              <EventCardSkeleton />
            </div>
          ) : visibleEvents.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
              title="No upcoming events in this category"
              description="Try switching back to All categories or browse the full events directory."
              action={
                selectedCategory !== 'All' ? (
                  <Chip selected={false} onClick={() => setSelectedCategory('All')}>
                    Show all categories
                  </Chip>
                ) : null
              }
            />
          ) : (
            <motion.div
              key={selectedCategory}
              variants={reducedMotion ? undefined : cardStaggerContainer}
              initial={reducedMotion ? undefined : 'hidden'}
              whileInView={reducedMotion ? undefined : 'visible'}
              viewport={VIEWPORT_REVEAL}
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {visibleEvents.map((event) => (
                <motion.div key={event.id} variants={reducedMotion ? undefined : cardStaggerItem}>
                  <EventCard event={event} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
