import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error is displayed directly in the fallback UI without swallowing state.
  }

  private handleReload = (): void => {
    window.location.href = '/';
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="min-h-hero flex items-center justify-center bg-bg px-6 py-16 text-ink">
          <div className="glass-panel max-w-md rounded-card p-8 text-center">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-violet-accent">
              Something went wrong
            </p>
            <h1 className="mt-3 font-display text-2xl font-semibold">
              Unable to render this page
            </h1>
            <p className="mt-3 text-sm text-muted">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="btn-primary-gradient mt-6 inline-flex min-h-[44px] items-center justify-center rounded-pill px-6 py-2.5 text-sm font-semibold text-ink transition-transform duration-150 active:scale-[0.97]"
            >
              Return home
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
