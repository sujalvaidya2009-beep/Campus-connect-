import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { EASE_CINEMATIC } from '../../animations/easing';
import { heroLineReducedVariants, heroLineVariants } from '../../animations/variants';
import { useSound } from '../../app/providers/useAppContext';
import { assetUrl } from '../../lib/assetUrl';
import { HeroAmbientCanvas } from './HeroAmbientCanvas';

export function HeroSection({ startAnimation }: { startAnimation: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const heroImgRef = useRef<HTMLImageElement>(null);
  const reducedMotion = useReducedMotion();
  const { playClick, playHover } = useSound();
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    // Apply lowercase fetchpriority via DOM attribute to avoid React 18.3.1 camelCase prop warning.
    heroImgRef.current?.setAttribute('fetchpriority', 'high');
  }, [imageError]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Capped at 60 px scroll parallax per Section 10; disabled under reduced motion.
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : 60]);

  const scrollToSection = (id: string) => {
    playClick();
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const handleImageError = () => {
    setImageError(true);
    console.warn(
      '[CampusConnect] Campus hero image missing or failed to load at public/images/mitaoe-campus.webp. Showing dark navy gradient fallback.',
    );
  };

  const lineVariants = reducedMotion ? heroLineReducedVariants : heroLineVariants;
  const animateState = startAnimation ? 'visible' : 'hidden';

  return (
    <section
      ref={sectionRef}
      aria-label="Welcome to MITAOE CampusConnect"
      className="min-h-hero relative flex w-full flex-col justify-end overflow-hidden bg-bg"
    >
      {/* Background campus photo with subtle zoom-in and scroll parallax */}
      <motion.div
        style={{ y: parallaxY }}
        initial={reducedMotion ? { scale: 1 } : { scale: 1.08 }}
        animate={startAnimation ? { scale: 1 } : reducedMotion ? { scale: 1 } : { scale: 1.08 }}
        transition={{ duration: reducedMotion ? 0 : 1.8, ease: EASE_CINEMATIC }}
        className="pointer-events-none absolute inset-0 -bottom-16"
      >
        {!imageError ? (
          <img
            ref={heroImgRef}
            src={assetUrl('/images/mitaoe-campus-1280.webp')}
            srcSet={`${assetUrl('/images/mitaoe-campus-768.webp')} 768w, ${assetUrl('/images/mitaoe-campus-1280.webp')} 1280w, ${assetUrl('/images/mitaoe-campus.webp')} 1500w`}
            sizes="100vw"
            width={1500}
            height={1000}
            alt="MIT Academy of Engineering campus building in Alandi, Pune"
            decoding="async"
            onError={handleImageError}
            className="hero-campus-img h-full w-full"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full"
            style={{
              background: 'linear-gradient(160deg, #05060f 0%, #0a1030 55%, #120d36 100%)',
            }}
          />
        )}
      </motion.div>

      {/* Bottom-to-top gradient overlay preserving building visibility in the middle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(5,6,15,0.88) 0%, rgba(5,6,15,0.52) 38%, rgba(5,6,15,0.30) 68%, rgba(5,6,15,0.42) 100%)',
        }}
      />

      {/* Single faint drifting violet glow at lower-left */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-24 -left-24 h-[520px] w-[520px] rounded-full ${
          reducedMotion ? '' : 'hero-glow-drift'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.36) 0%, rgba(109, 40, 217, 0.14) 40%, rgba(5, 6, 15, 0) 72%)',
        }}
      />

      {/* Live ambient floating sparks keeping hero feeling alive without obscuring campus photo */}
      <HeroAmbientCanvas />

      {/* Minimal keynote HUD corner ticks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 bottom-6 top-[calc(var(--nav-height)+1.25rem)] hidden md:block"
      >
        <span className="absolute left-0 top-0 h-5 w-5 border-l border-t border-white/25" />
        <span className="absolute right-0 top-0 h-5 w-5 border-r border-t border-white/25" />
        <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-white/25" />
        <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-white/25" />
      </div>

      {/* Hero foreground copy */}
      <div className="container-cc relative z-10 pb-20 pt-28 text-center md:pb-24 md:text-left">
        <motion.p
          custom={0}
          variants={lineVariants}
          initial="hidden"
          animate={animateState}
          className="text-xs font-medium uppercase tracking-[0.22em] text-ink/90 sm:text-sm"
        >
          MIT Academy of Engineering, Alandi
        </motion.p>

        <h1 className="text-hero mt-4 font-display uppercase text-ink">
          <motion.span
            custom={1}
            variants={lineVariants}
            initial="hidden"
            animate={animateState}
            className="block"
          >
            YOUR CAMPUS.
          </motion.span>
          <motion.span
            custom={2}
            variants={lineVariants}
            initial="hidden"
            animate={animateState}
            className="block"
          >
            YOUR COMMUNITY.
          </motion.span>
          <motion.span
            custom={3}
            variants={lineVariants}
            initial="hidden"
            animate={animateState}
            className="block bg-gradient-to-r from-[#F5F7FF] via-[#D6C6FF] to-[#8B5CF6] bg-clip-text text-transparent"
          >
            YOUR EXPERIENCE.
          </motion.span>
        </h1>

        <motion.p
          custom={4}
          variants={lineVariants}
          initial="hidden"
          animate={animateState}
          className="mx-auto mt-6 max-w-[52ch] text-base text-ink/90 sm:text-lg md:mx-0"
        >
          Discover the events, communities, and opportunities that make MITAOE unforgettable.
        </motion.p>

        <motion.div
          custom={5}
          variants={lineVariants}
          initial="hidden"
          animate={animateState}
          className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center md:justify-start"
        >
          <button
            type="button"
            onClick={() => scrollToSection('events')}
            onMouseEnter={playHover}
            className="btn-primary-gradient inline-flex min-h-[48px] items-center justify-center rounded-pill border border-white/15 px-7 text-sm font-semibold uppercase tracking-[0.06em] text-ink transition-transform duration-200 hover:scale-[1.02] active:scale-[0.97]"
          >
            EXPLORE EVENTS
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('clubs')}
            onMouseEnter={playHover}
            className="glass-panel inline-flex min-h-[48px] items-center justify-center rounded-pill border border-white/25 px-7 text-sm font-semibold uppercase tracking-[0.06em] text-ink transition-colors duration-200 hover:border-white/45 hover:bg-white/10 active:scale-[0.97]"
          >
            DISCOVER CLUBS
          </button>
        </motion.div>
      </div>

      {/* Subtle scroll cue */}
      <button
        type="button"
        onClick={() => scrollToSection('featured')}
        aria-label="Scroll to featured event"
        className="absolute bottom-5 left-1/2 z-10 inline-flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-pill border border-white/20 bg-bg/50 text-ink/85 transition-colors hover:border-violet-accent/60 hover:text-ink"
      >
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </button>
    </section>
  );
}
