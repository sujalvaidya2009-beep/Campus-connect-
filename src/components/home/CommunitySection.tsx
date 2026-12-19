import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { VIEWPORT_REVEAL } from '../../animations/easing';
import { revealReducedVariants, revealVariants } from '../../animations/variants';
import { useSound } from '../../app/providers/useAppContext';

export function CommunitySection({
  clubCount,
  publishedEventCount,
}: {
  clubCount: number;
  publishedEventCount: number;
}) {
  const reducedMotion = useReducedMotion();
  const { playClick, playHover } = useSound();

  return (
    <section
      aria-labelledby="community-heading"
      className="section-pad border-t border-white/10 bg-bg"
    >
      <div className="container-cc">
        <motion.div
          variants={reducedMotion ? revealReducedVariants : revealVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_REVEAL}
          className="glass-panel glass-prism-top relative overflow-hidden rounded-card px-7 py-12 sm:px-12 sm:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(139, 92, 246, 0.24) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 72%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-violet-accent">
                Campus community
              </p>
              <h2 id="community-heading" className="text-section mt-3 font-display text-ink">
                One place for what happens across MITAOE.
              </h2>
              <p className="mt-4 max-w-[54ch] text-base text-muted">
                Browse published events and student-led clubs in one directory. Save events on
                this device and revisit them whenever you are ready.
              </p>

              <Link
                to="/clubs"
                onClick={playClick}
                onMouseEnter={playHover}
                className="btn-primary-gradient group mt-8 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-pill border border-white/15 px-7 text-sm font-semibold text-ink transition-transform duration-200 hover:scale-[1.02] active:scale-[0.97]"
              >
                <span>Explore clubs</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              <div className="rounded-2xl border border-white/12 bg-white/5 p-6">
                <p className="font-display text-4xl font-bold text-ink">{clubCount}</p>
                <p className="mt-2 text-sm text-muted">
                  {clubCount === 1 ? 'Active club listed' : 'Active clubs listed'}
                </p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/5 p-6">
                <p className="font-display text-4xl font-bold text-ink">{publishedEventCount}</p>
                <p className="mt-2 text-sm text-muted">
                  {publishedEventCount === 1 ? 'Published event' : 'Published events'}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
