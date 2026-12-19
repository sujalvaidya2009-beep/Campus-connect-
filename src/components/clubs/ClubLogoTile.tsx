import { useState } from 'react';
import { getInitials } from '../../lib/format';
import { getClubAccent } from './clubAccent';

export function ClubLogoTile({
  name,
  slug,
  logoUrl,
  size = 'md',
  index,
}: {
  name: string;
  slug: string;
  logoUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  index?: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const accent = getClubAccent(slug, index);
  const showImage = Boolean(logoUrl) && !imgFailed;

  const sizeClass =
    size === 'lg'
      ? 'h-20 w-20 text-2xl rounded-2xl'
      : size === 'sm'
        ? 'h-10 w-10 text-xs rounded-xl'
        : 'h-14 w-14 text-base rounded-2xl';

  const dim = size === 'lg' ? 80 : size === 'sm' ? 40 : 56;

  if (showImage) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        width={dim}
        height={dim}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} shrink-0 border border-white/15 bg-bg-2 object-cover`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} flex shrink-0 items-center justify-center border bg-gradient-to-br font-display font-bold tracking-tight text-ink ${accent.tileBg}`}
      style={{ borderColor: accent.border }}
    >
      {getInitials(name)}
    </div>
  );
}
