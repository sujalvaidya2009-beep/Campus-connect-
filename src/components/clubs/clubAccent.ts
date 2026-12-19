export interface ClubAccent {
  glow: string;
  tileBg: string;
  border: string;
  coverGradient: string;
}

const DEFAULT_ACCENT: ClubAccent = {
  glow: 'rgba(139, 92, 246, 0.28)',
  tileBg: 'from-[#8B5CF6]/30 to-[#6D28D9]/45',
  border: 'rgba(139, 92, 246, 0.45)',
  coverGradient: 'from-[#1f164c] via-[#0e1435] to-[#05060f]',
};

const ACCENT_PALETTE: readonly ClubAccent[] = [
  DEFAULT_ACCENT,
  {
    glow: 'rgba(56, 189, 248, 0.24)',
    tileBg: 'from-[#38BDF8]/25 to-[#6D28D9]/35',
    border: 'rgba(56, 189, 248, 0.42)',
    coverGradient: 'from-[#0d2240] via-[#0e1435] to-[#05060f]',
  },
  {
    glow: 'rgba(109, 40, 217, 0.34)',
    tileBg: 'from-[#6D28D9]/40 to-[#4C1D95]/50',
    border: 'rgba(139, 92, 246, 0.40)',
    coverGradient: 'from-[#24124a] via-[#101032] to-[#05060f]',
  },
  {
    glow: 'rgba(124, 118, 246, 0.28)',
    tileBg: 'from-[#7C76F6]/30 to-[#38BDF8]/25',
    border: 'rgba(124, 118, 246, 0.44)',
    coverGradient: 'from-[#16194a] via-[#0c1638] to-[#05060f]',
  },
  {
    glow: 'rgba(79, 132, 248, 0.28)',
    tileBg: 'from-[#4F84F8]/30 to-[#6D28D9]/35',
    border: 'rgba(79, 132, 248, 0.42)',
    coverGradient: 'from-[#0f1d45] via-[#0d1130] to-[#05060f]',
  },
  {
    glow: 'rgba(155, 92, 246, 0.28)',
    tileBg: 'from-[#9B5CF6]/30 to-[#38BDF8]/20',
    border: 'rgba(155, 92, 246, 0.42)',
    coverGradient: 'from-[#221549] via-[#0d1332] to-[#05060f]',
  },
  {
    glow: 'rgba(94, 160, 248, 0.26)',
    tileBg: 'from-[#5EA0F8]/28 to-[#8B5CF6]/35',
    border: 'rgba(94, 160, 248, 0.42)',
    coverGradient: 'from-[#111e42] via-[#14133a] to-[#05060f]',
  },
];

function hashSlug(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getClubAccent(slug: string, index?: number): ClubAccent {
  const safeIndex =
    typeof index === 'number' && index >= 0
      ? index % ACCENT_PALETTE.length
      : hashSlug(slug) % ACCENT_PALETTE.length;
  return ACCENT_PALETTE[safeIndex] ?? DEFAULT_ACCENT;
}
