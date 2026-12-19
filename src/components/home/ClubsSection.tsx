import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { VIEWPORT_REVEAL } from '../../animations/easing';
import {
  cardStaggerContainer,
  cardStaggerItem,
  revealReducedVariants,
  revealVariants,
} from '../../animations/variants';
import { useSound } from '../../app/providers/useAppContext';
import type { Club } from '../../data/types';
import { ClubCard } from '../clubs/ClubCard';

export function ClubsSection({ clubs }: { clubs: readonly Club[] }) {
  const reducedMotion = useReducedMotion();
  const { playClick } = useSound();

  return (
    <section
      id="clubs"
      aria-labelledby="clubs-heading"
      className="section-pad border-t border-white/10 bg-bg-2/35"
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
              Communities
            </p>
            <h2 id="clubs-heading" className="text-section mt-2 font-display text-ink">
              Student clubs
            </h2>
          </div>

          <Link
            to="/clubs"
            onClick={playClick}
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-violet-accent"
          >
            <span>View all clubs</span>
            <ArrowRight
              className="h-4 w-4 text-violet-accent transition-transform duration-200 group-hover:translate-x-[3px]"
              aria-hidden="true"
            />
          </Link>
        </motion.div>

        {/* Horizontal snap-scrolling rail on mobile; responsive grid from tablet up */}
        <motion.div
          variants={reducedMotion ? undefined : cardStaggerContainer}
          initial={reducedMotion ? undefined : 'hidden'}
          whileInView={reducedMotion ? undefined : 'visible'}
          viewport={VIEWPORT_REVEAL}
          aria-label="Student clubs list"
          className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
        >
          {clubs.map((club, index) => (
            <motion.div
              key={club.id}
              variants={reducedMotion ? undefined : cardStaggerItem}
              className="w-[82vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none md:shrink"
            >
              <ClubCard club={club} index={index} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
