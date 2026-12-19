import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSound } from '../../app/providers/useAppContext';
import type { Club } from '../../data/types';
import { ClubCoverArtwork } from './ClubCoverArtwork';
import { ClubLogoTile } from './ClubLogoTile';

export function ClubCard({ club, index }: { club: Club; index?: number }) {
  const { playClick, playHover } = useSound();

  // PLACEHOLDER: When tagline/description are unset, show muted factual fallback copy.
  const shortLine = club.tagline?.trim() || 'Description coming soon';

  return (
    <Link
      to={`/clubs/${club.slug}`}
      onClick={playClick}
      onMouseEnter={playHover}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
      }}
      className="glass-panel card-interactive card-spotlight group relative flex h-full flex-col overflow-hidden rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-accent"
    >
      {/* Bespoke geometric cover design per club */}
      <div className="relative h-28 w-full overflow-hidden border-b border-white/10">
        <ClubCoverArtwork
          name={club.name}
          slug={club.slug}
          coverUrl={club.coverUrl}
          index={index}
          className="transition-transform duration-300 motion-safe:group-hover:scale-[1.04]"
        />
        <span className="absolute right-3 top-3 inline-flex items-center rounded-pill border border-white/20 bg-bg/75 px-3 py-1 text-xs font-medium text-ink backdrop-blur-sm">
          {club.category}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col px-6 pb-6">
        <div className="-mt-7 mb-3.5 w-fit rounded-2xl bg-bg/90 p-1 shadow-[0_8px_24px_rgba(5,6,15,0.65)] ring-1 ring-white/15">
          <ClubLogoTile name={club.name} slug={club.slug} logoUrl={club.logoUrl} index={index} />
        </div>

        <h3 className="font-display text-xl font-semibold text-ink transition-colors group-hover:text-violet-accent">
          {club.name}
        </h3>

        <p className="mt-1.5 text-sm text-muted">{shortLine}</p>

        <div className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-medium text-ink">
          <span>Explore</span>
          <ArrowRight
            className="h-4 w-4 text-violet-accent transition-transform duration-200 motion-safe:group-hover:translate-x-[3px]"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}
