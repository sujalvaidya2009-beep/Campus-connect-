import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Volume2, VolumeX, X } from 'lucide-react';
import { EASE_CINEMATIC } from '../../animations/easing';
import { useSound } from '../../app/providers/useAppContext';

export interface NavItem {
  label: string;
  to: string;
}

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MobileMenu({
  open,
  items,
  onClose,
}: {
  open: boolean;
  items: readonly NavItem[];
  onClose: () => void;
}) {
  const { pathname } = useLocation();
  const { enabled, toggleSound, playClick } = useSound();
  const reducedMotion = useReducedMotion();
  const sheetRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const node = sheetRef.current;
    const firstFocusable = node?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    firstFocusable?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Tab' && node) {
        const focusables = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          id="mobile-nav-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.25, ease: EASE_CINEMATIC }}
          className="fixed inset-0 z-[70] bg-bg/95 backdrop-blur-xl md:hidden"
        >
          <motion.div
            ref={sheetRef}
            initial={reducedMotion ? { opacity: 0 } : { x: '100%', opacity: 0.4 }}
            animate={reducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { x: '100%', opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.3, ease: EASE_CINEMATIC }}
            className="safe-pb flex h-full flex-col justify-between px-6 py-6"
          >
            <div className="flex items-center justify-between">
              <Link
                to="/"
                onClick={() => {
                  playClick();
                  onClose();
                }}
                className="font-display text-xl font-semibold tracking-tight text-ink"
              >
                Campus<span className="text-violet-accent">Connect</span>
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-white/15 bg-white/5 text-ink transition-colors hover:bg-white/15"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile primary" className="my-auto flex flex-col gap-2">
              {items.map((item) => {
                const isActive = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => {
                      playClick();
                      onClose();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[56px] items-center rounded-2xl border px-4 font-display text-2xl font-semibold transition-colors ${
                      isActive
                        ? 'border-violet-accent/40 bg-violet-deep/30 text-ink'
                        : 'border-transparent text-muted hover:bg-white/5 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={enabled}
                aria-label="Sound on/off"
                className="glass-panel flex min-h-[48px] w-full items-center justify-between rounded-pill px-5 text-sm font-medium text-ink"
              >
                <span>Sound effects</span>
                <span className="inline-flex items-center gap-2 text-muted">
                  {enabled ? (
                    <>
                      <Volume2 className="h-4 w-4 text-violet-accent" aria-hidden="true" />
                      <span className="text-ink">On</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                      <span>Off</span>
                    </>
                  )}
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
