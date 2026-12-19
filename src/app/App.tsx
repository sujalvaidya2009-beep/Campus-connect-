import { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { EnterGate } from '../components/layout/EnterGate';
import { hasSeenEnterGate } from '../components/layout/enterGateState';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { BookmarksProvider } from './providers/BookmarksProvider';
import { DataProvider } from './providers/DataProvider';
import { ErrorBoundary } from './providers/ErrorBoundary';
import { SoundProvider } from './providers/SoundProvider';
import { ToastProvider } from './providers/ToastProvider';
import { AppRoutes } from './routes';

function AppShell() {
  const [showGate, setShowGate] = useState<boolean>(() => !hasSeenEnterGate());

  return (
    <div className="flex min-h-hero flex-col bg-bg text-ink">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {showGate ? <EnterGate onClose={() => setShowGate(false)} /> : null}

      <Navbar />
      <div className="flex-1">
        <AppRoutes heroReady={!showGate} />
      </div>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ToastProvider>
            <SoundProvider>
              <DataProvider>
                <BookmarksProvider>
                  <AppShell />
                </BookmarksProvider>
              </DataProvider>
            </SoundProvider>
          </ToastProvider>
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
