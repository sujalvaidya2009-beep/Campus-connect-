import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PageTransition } from '../components/layout/PageTransition';
import { TechBackdrop, type TechBackdropVariant } from '../components/layout/TechBackdrop';

const HomePage = lazy(() => import('../pages/Home'));
const EventsPage = lazy(() => import('../pages/Events'));
const EventDetailPage = lazy(() => import('../pages/EventDetail'));
const ClubsPage = lazy(() => import('../pages/Clubs'));
const ClubDetailPage = lazy(() => import('../pages/ClubDetail'));
const AboutPage = lazy(() => import('../pages/About'));
const NotFoundPage = lazy(() => import('../pages/NotFound'));

// Admin section is lazily loaded so auth, forms, and CRUD stay in a separate chunk.
const AdminSection = lazy(() => import('../admin/AdminSection'));

function RouteLoadingFallback() {
  return (
    <main
      id="main-content"
      className="min-h-hero flex items-center justify-center bg-bg pt-[var(--nav-height)]"
      aria-busy="true"
    >
      <p className="text-sm text-muted">Loading...</p>
    </main>
  );
}

export function AppRoutes({ heroReady }: { heroReady: boolean }) {
  const location = useLocation();
  const isHomeRoute = location.pathname === '/';
  const isAdminRoute = location.pathname === '/admin' || location.pathname.startsWith('/admin/');
  const routeKey = isAdminRoute ? '/admin' : location.pathname;

  const backdropVariant: TechBackdropVariant = location.pathname.startsWith('/events')
    ? 'events'
    : location.pathname.startsWith('/clubs')
      ? 'clubs'
      : location.pathname.startsWith('/about')
        ? 'about'
        : isAdminRoute
          ? 'admin'
          : 'default';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const path = location.pathname;
    let title = 'MITAOE CampusConnect — Events & Clubs';
    if (path === '/events') title = 'Events — MITAOE CampusConnect';
    else if (path.startsWith('/events/')) title = 'Event Details — MITAOE CampusConnect';
    else if (path === '/clubs') title = 'Clubs — MITAOE CampusConnect';
    else if (path.startsWith('/clubs/')) title = 'Club Details — MITAOE CampusConnect';
    else if (path === '/about') title = 'About — MITAOE CampusConnect';
    else if (path.startsWith('/admin')) title = 'Admin — MITAOE CampusConnect';
    document.title = title;
  }, [location.pathname]);

  return (
    <div className="relative">
      {!isHomeRoute ? <TechBackdrop variant={backdropVariant} /> : null}
      <div className="relative z-10">
        <Suspense fallback={<RouteLoadingFallback />}>
          <AnimatePresence mode="wait" initial={false}>
            <Routes location={location} key={routeKey}>
          <Route
            path="/"
            element={
              <PageTransition>
                <HomePage heroReady={heroReady} />
              </PageTransition>
            }
          />
          <Route
            path="/events"
            element={
              <PageTransition>
                <EventsPage />
              </PageTransition>
            }
          />
          <Route
            path="/events/:slug"
            element={
              <PageTransition>
                <EventDetailPage />
              </PageTransition>
            }
          />
          <Route
            path="/clubs"
            element={
              <PageTransition>
                <ClubsPage />
              </PageTransition>
            }
          />
          <Route
            path="/clubs/:slug"
            element={
              <PageTransition>
                <ClubDetailPage />
              </PageTransition>
            }
          />
          <Route
            path="/about"
            element={
              <PageTransition>
                <AboutPage />
              </PageTransition>
            }
          />

          <Route
            path="/admin/*"
            element={
              <PageTransition>
                <AdminSection />
              </PageTransition>
            }
          />

          <Route
            path="*"
            element={
              <PageTransition>
                <NotFoundPage />
              </PageTransition>
            }
          />
        </Routes>
      </AnimatePresence>
    </Suspense>
      </div>
    </div>
  );
}
