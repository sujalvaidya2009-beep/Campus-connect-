import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '../../app/providers/useAppContext';

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'error'
              ? AlertCircle
              : Info;
        const accent =
          toast.tone === 'success'
            ? 'border-violet-accent/50 text-ink'
            : toast.tone === 'error'
              ? 'border-red-400/50 text-ink'
              : 'border-white/20 text-ink';

        return (
          <div
            key={toast.id}
            role="status"
            className={`glass-panel pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-xl ${accent}`}
          >
            <Icon className="h-4 w-4 shrink-0 text-violet-accent" aria-hidden="true" />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-pill text-muted transition-colors hover:bg-white/10 hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
