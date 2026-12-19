import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { useSound } from '../../app/providers/useAppContext';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  soundHover?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'btn-primary-gradient text-ink border border-white/15',
  secondary:
    'glass-panel text-ink border border-white/15 hover:border-white/35 hover:bg-white/10',
  ghost: 'bg-transparent text-muted hover:text-ink hover:bg-white/5 border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-4 text-sm gap-2',
  md: 'min-h-[44px] px-6 py-2.5 text-sm gap-2',
  lg: 'min-h-[48px] px-7 py-3 text-sm sm:text-base gap-2.5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    icon,
    soundHover = false,
    className = '',
    onClick,
    onMouseEnter,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  const { playClick, playHover } = useSound();
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onMouseEnter={(event) => {
        if (!isDisabled && (soundHover || variant === 'primary')) {
          playHover();
        }
        onMouseEnter?.(event);
      }}
      onClick={(event) => {
        if (!isDisabled) {
          playClick();
        }
        onClick?.(event);
      }}
      className={[
        'group inline-flex items-center justify-center rounded-pill font-medium tracking-[0.01em] transition-all duration-200',
        'active:scale-[0.97] hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 disabled:active:scale-100',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : icon}
      <span>{children}</span>
    </button>
  );
});
