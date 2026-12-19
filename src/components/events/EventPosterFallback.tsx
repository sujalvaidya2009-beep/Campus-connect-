import { Calendar, Cpu, Dumbbell, Flame, Music, Trophy, Wrench } from 'lucide-react';
import type { Category } from '../../data/types';

const CATEGORY_ICON_MAP: Record<Category, typeof Calendar> = {
  Technical: Cpu,
  Cultural: Music,
  Sports: Dumbbell,
  Workshops: Wrench,
  Hackathons: Flame,
  Competitions: Trophy,
  Other: Calendar,
};

const CATEGORY_GRADIENT_MAP: Record<Category, string> = {
  Technical: 'from-[#1a1444] via-[#10183a] to-[#081529]',
  Cultural: 'from-[#28134a] via-[#181036] to-[#0a0d24]',
  Sports: 'from-[#0f243e] via-[#101736] to-[#080c1f]',
  Workshops: 'from-[#1d1646] via-[#0e1b35] to-[#080c1e]',
  Hackathons: 'from-[#2e1654] via-[#16143d] to-[#0a1a35]',
  Competitions: 'from-[#1c1340] via-[#14173c] to-[#0b1f38]',
  Other: 'from-[#1e1545] via-[#0e1330] to-[#070a1c]',
};

export function EventPosterFallback({
  category,
  title,
  compact = false,
}: {
  category: Category;
  title?: string;
  compact?: boolean;
}) {
  const Icon = CATEGORY_ICON_MAP[category];
  const gradient = CATEGORY_GRADIENT_MAP[category];

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${gradient}`}
      aria-hidden="true"
    >
      <div
        className="pointer-events-none absolute -bottom-1/4 -left-1/4 h-3/4 w-3/4 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.28) 0%, transparent 70%)',
        }}
      />
      <div
        className="pointer-events-none absolute -right-1/4 -top-1/4 h-2/3 w-2/3 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(56,189,248,0.16) 0%, transparent 70%)',
        }}
      />
      <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center">
        <div
          className={`flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-violet-accent ${
            compact ? 'h-12 w-12' : 'h-16 w-16'
          }`}
        >
          <Icon className={compact ? 'h-6 w-6' : 'h-8 w-8'} />
        </div>
        {!compact && title ? (
          <span className="font-display text-lg font-semibold tracking-tight text-ink/90 sm:text-xl">
            {title}
          </span>
        ) : null}
      </div>
    </div>
  );
}
