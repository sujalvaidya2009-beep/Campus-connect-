import type { ButtonHTMLAttributes } from 'react';
import { useSound } from '../../app/providers/useAppContext';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export function Chip({
  selected = false,
  className = '',
  onClick,
  children,
  type = 'button',
  ...rest
}: ChipProps) {
  const { playClick } = useSound();

  return (
    <button
      type={type}
      aria-pressed={selected}
      onClick={(event) => {
        playClick();
        onClick?.(event);
      }}
      className={[
        'inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-pill border px-4 text-sm font-medium transition-all duration-200 active:scale-[0.97]',
        selected
          ? 'border-violet-accent bg-violet-deep text-ink shadow-[0_0_20px_rgba(139,92,246,0.35)]'
          : 'border-white/15 bg-white/5 text-muted hover:border-white/30 hover:bg-white/10 hover:text-ink',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}
