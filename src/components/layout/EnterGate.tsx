import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useSound } from '../../app/providers/useAppContext';
import { EASE_CINEMATIC } from '../../animations/easing';
import { markEnterGateSeen } from './enterGateState';
import { soundManager } from '../../lib/sound';

const AUTO_DISMISS_MS = 6000;

export function EnterGate({ onClose }: { onClose: () => void }) {
  const reducedMotion = useReducedMotion();
  const { enableSound, disableSound, playOpen } = useSound();
  const [revealDone, setRevealDone] = useState(Boolean(reducedMotion));
  const [closing, setClosing] = useState(false);
  const silentBtnRef = useRef<HTMLButtonElement>(null);
  const soundBtnRef = useRef<HTMLButtonElement>(null);
  const closedRef = useRef(false);

  const finish = (choice: 'sound' | 'silent' | 'skip' | 'timeout') => {
    if (closedRef.current) return;
    closedRef.current = true;
    markEnterGateSeen();

    if (choice === 'sound') {
      enableSound(true);
      playOpen();
    } else if (choice === 'silent') {
      disableSound(true);
    }
    // 'skip' and 'timeout' enter silently without overwriting any saved preference.

    setClosing(true);
    window.setTimeout(
      () => {
        onClose();
      },
      reducedMotion ? 80 : 280,
    );
  };

  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const revealTimer = window.setTimeout(
      () => {
        setRevealDone(true);
      },
      reducedMotion ? 0 : 900,
    );

    const autoTimer = window.setTimeout(() => {
      finishRef.current('timeout');
    }, AUTO_DISMISS_MS);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finishRef.current('skip');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(revealTimer);
      window.clearTimeout(autoTimer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!revealDone) return;
    const saved = soundManager.getSavedPreference();
    if (saved === 'off') {
      silentBtnRef.current?.focus();
    } else {
      soundBtnRef.current?.focus();
    }
  }, [revealDone]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to MITAOE CampusConnect"
      initial={{ opacity: 1 }}
      animate={{ opacity: closing ? 0 : 1 }}
      transition={{ duration: reducedMotion ? 0.08 : 0.28, ease: EASE_CINEMATIC }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-bg px-6 text-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 45% at 50% 48%, rgba(139, 92, 246, 0.18) 0%, rgba(5, 6, 15, 0) 72%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center">
        <motion.div
          initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.9, ease: EASE_CINEMATIC }}
          className="relative overflow-hidden rounded-2xl px-6 py-4"
        >
          {!reducedMotion ? (
            <span
              aria-hidden="true"
              className="logo-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
          ) : null}
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-muted">
            MIT Academy of Engineering, Alandi
          </p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Campus<span className="text-violet-accent">Connect</span>
          </p>
        </motion.div>

        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: revealDone ? 1 : 0, y: revealDone ? 0 : 12 }}
          transition={{ duration: reducedMotion ? 0.12 : 0.45, ease: EASE_CINEMATIC }}
          className="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4"
        >
          <button
            ref={soundBtnRef}
            type="button"
            onClick={() => finish('sound')}
            className="btn-primary-gradient inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-pill border border-white/15 px-7 text-sm font-semibold text-ink transition-transform duration-150 hover:scale-[1.02] active:scale-[0.97] sm:w-auto"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Enter with sound</span>
          </button>

          <button
            ref={silentBtnRef}
            type="button"
            onClick={() => finish('silent')}
            className="glass-panel inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-pill border border-white/15 px-7 text-sm font-medium text-ink transition-colors hover:border-white/35 hover:bg-white/10 active:scale-[0.97] sm:w-auto"
          >
            <VolumeX className="h-4 w-4" aria-hidden="true" />
            <span>Enter silently</span>
          </button>
        </motion.div>

        <button
          type="button"
          onClick={() => finish('skip')}
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-pill px-4 text-xs font-medium uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink"
        >
          Skip
        </button>
      </div>
    </motion.div>
  );
}
