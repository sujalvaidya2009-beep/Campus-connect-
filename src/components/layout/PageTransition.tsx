import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_CINEMATIC } from '../../animations/easing';
import {
  pageTransitionReducedVariants,
  pageTransitionVariants,
} from '../../animations/variants';

export function PageTransition({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className="relative"
      variants={reducedMotion ? pageTransitionReducedVariants : pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Subtle violet light-beam sweep across the top edge on route enter */}
      {!reducedMotion ? (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0.95, transformOrigin: '0% 50%' }}
          animate={{ scaleX: 1, opacity: 0, transformOrigin: '100% 50%' }}
          transition={{ duration: 0.55, ease: EASE_CINEMATIC }}
          className="pointer-events-none fixed inset-x-0 top-[var(--nav-height)] z-50 h-[2px] bg-gradient-to-r from-transparent via-violet-accent to-blue-glow"
        />
      ) : null}

      {/* Brief soft violet screen veil that fades away as the new page lands */}
      {!reducedMotion ? (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.26, y: 18 }}
          animate={{ opacity: 0, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_CINEMATIC }}
          className="pointer-events-none fixed inset-0 z-30"
          style={{
            background:
              'linear-gradient(to bottom, rgba(139, 92, 246, 0.16) 0%, rgba(5, 6, 15, 0) 48%)',
          }}
        />
      ) : null}

      {children}
    </motion.div>
  );
}
