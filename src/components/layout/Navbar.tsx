import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Menu, Volume2, VolumeX } from 'lucide-react';
import { useSound } from '../../app/providers/useAppContext';
import { MobileMenu, type NavItem } from './MobileMenu';

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Events', to: '/events' },
  { label: 'Clubs', to: '/clubs' },
  { label: 'About', to: '/about' },
];

export function Navbar() {
  const { pathname } = useLocation();
  const { enabled, toggleSound, playClick } = useSound();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      <header
        className={`glass-nav fixed inset-x-0 top-0 z-40 h-[var(--nav-height)] ${
          scrolled ? 'is-scrolled' : ''
        }`}
      >
        <div className="container-cc flex h-full items-center justify-between gap-4">
          <Link
            to="/"
            onClick={playClick}
            className="inline-flex min-h-[44px] items-center font-display text-lg font-semibold tracking-tight text-ink sm:text-xl"
          >
            Campus<span className="text-violet-accent">Connect</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={playClick}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex min-h-[44px] items-center rounded-pill px-4 text-sm font-medium transition-colors ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-pill border border-violet-accent/45 bg-violet-deep/35 shadow-[0_0_20px_rgba(139,92,246,0.32)]"
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={enabled}
              aria-label="Sound on/off"
              title={enabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="hidden h-11 w-11 items-center justify-center rounded-pill border border-white/15 bg-white/5 text-ink transition-colors hover:border-white/30 hover:bg-white/10 md:inline-flex"
            >
              {enabled ? (
                <Volume2 className="h-4 w-4 text-violet-accent" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-muted" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setMenuOpen(true);
              }}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-sheet"
              className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-white/15 bg-white/5 text-ink transition-colors hover:bg-white/10 md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        {/* Live scroll progress laser line */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progressScale, transformOrigin: '0% 50%' }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-violet-accent via-blue-glow to-violet-accent"
        />
      </header>

      <MobileMenu open={menuOpen} items={NAV_ITEMS} onClose={() => setMenuOpen(false)} />
    </>
  );
}
