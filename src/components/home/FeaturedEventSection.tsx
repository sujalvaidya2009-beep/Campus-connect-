import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calendar, ExternalLink, MapPin, Sparkles } from 'lucide-react';
import { VIEWPORT_REVEAL } from '../../animations/easing';
import { revealReducedVariants, revealVariants } from '../../animations/variants';
import { useSound } from '../../app/providers/useAppContext';
import type { EventItem } from '../../data/types';
import { formatEventDate, formatVenue, isValidExternalUrl } from '../../lib/format';
import { EventPosterFallback } from '../events/EventPosterFallback';

export function FeaturedEventSection({ event }: { event: EventItem | null }) {
  const reducedMotion = useReducedMotion();
  const { playClick, playHover } = useSound();
  const [imgFailed, setImgFailed] = useState(false);

  if (!event) return null;

  const hasRegistration = isValidExternalUrl(event.registrationUrl);
  const showImage = Boolean(event.posterUrl) && !imgFailed;
  // PLACEHOLDER: When event summary/description are unset, render factual placeholder copy.
  const copy = event.summary?.trim() || event.description?.trim() || 'Details coming soon.';

  return (
    <section id="featured" aria-labelledby="featured-heading" className="section-pad section-tech-grid bg-bg">
      <div className="container-cc">
        <motion.div
          variants={reducedMotion ? revealReducedVariants : revealVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_REVEAL}
          className="glass-panel glass-prism-top overflow-hidden rounded-card shadow-[0_24px_60px_rgba(5,6,15,0.7),0_0_40px_rgba(139,92,246,0.12)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 lg:col-span-7 lg:aspect-auto lg:min-h-[400px] lg:border-b-0 lg:border-r">
              {showImage ? (
                <img
                  src={event.posterUrl}
                  alt={`${event.title} featured poster`}
                  width={960}
                  height={600}
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <EventPosterFallback category={event.category} title={event.title} />
              )}
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-pill border border-violet-accent/45 bg-violet-deep/30 px-3 py-1 text-xs font-medium text-ink">
                  <Sparkles className="h-3.5 w-3.5 text-violet-accent" aria-hidden="true" />
                  Featured
                </span>
                <span className="inline-flex items-center rounded-pill border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-muted">
                  {event.category}
                </span>
              </div>

              <h2 id="featured-heading" className="text-section mt-5 font-display text-ink">
                {event.title}
              </h2>

              <p className="mt-4 text-base text-muted">{copy}</p>

              <div className="mt-6 space-y-2.5 text-sm text-muted">
                <p className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 shrink-0 text-violet-accent" aria-hidden="true" />
                  <span>{formatEventDate(event.startAt)}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-violet-accent" aria-hidden="true" />
                  <span>{formatVenue(event.venue)}</span>
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to={`/events/${event.slug}`}
                  onClick={playClick}
                  onMouseEnter={playHover}
                  className="btn-primary-gradient group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill border border-white/15 px-6 text-sm font-semibold text-ink transition-transform duration-200 hover:scale-[1.02] active:scale-[0.97]"
                >
                  <span>Explore event</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]"
                    aria-hidden="true"
                  />
                </Link>

                {hasRegistration ? (
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={playClick}
                    className="glass-panel inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill border border-white/20 px-6 text-sm font-medium text-ink transition-colors hover:border-white/40 hover:bg-white/10 active:scale-[0.97]"
                  >
                    <span>Register</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-[48px] cursor-not-allowed items-center justify-center rounded-pill border border-white/10 bg-white/5 px-6 text-sm font-medium text-muted opacity-75"
                  >
                    Registration opens soon
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
