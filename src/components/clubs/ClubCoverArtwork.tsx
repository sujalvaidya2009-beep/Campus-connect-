import { useState } from 'react';
import { getClubAccent } from './clubAccent';

function ClubPatternSvg({ slug }: { slug: string }) {
  switch (slug) {
    case 'gdg':
      return (
        <svg
          className="h-full w-full opacity-55"
          viewBox="0 0 480 210"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pat-gdg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#pat-gdg)" strokeWidth="1.2">
            <polygon points="310,18 358,46 358,102 310,130 262,102 262,46" />
            <polygon points="396,68 444,96 444,152 396,180 348,152 348,96" opacity="0.65" />
            <polygon points="224,68 272,96 272,152 224,180 176,152 176,96" opacity="0.4" />
            <line x1="120" y1="18" x2="310" y2="18" strokeOpacity="0.25" />
            <line x1="358" y1="46" x2="480" y2="46" strokeOpacity="0.25" />
          </g>
          <g fill="#38BDF8">
            <circle cx="310" cy="18" r="3" />
            <circle cx="358" cy="46" r="3" />
            <circle cx="310" cy="130" r="3" fill="#8B5CF6" />
            <circle cx="396" cy="68" r="2.5" opacity="0.8" />
            <circle cx="348" cy="152" r="2.5" fill="#8B5CF6" />
          </g>
        </svg>
      );

    case 'e-cell':
      return (
        <svg
          className="h-full w-full opacity-60"
          viewBox="0 0 480 210"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pat-ecell" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#pat-ecell)" strokeWidth="1.4">
            <path d="M90,205 Q245,155 415,24" />
            <path d="M135,205 Q280,165 445,48" strokeOpacity="0.55" />
            <path d="M190,205 Q325,175 470,84" strokeOpacity="0.35" />
            <polyline points="392,24 415,24 415,47" />
          </g>
          <g fill="#8B5CF6" opacity="0.35">
            <polygon points="340,190 368,140 396,190" />
            <polygon points="382,190 412,115 442,190" fill="#38BDF8" opacity="0.22" />
          </g>
          <circle cx="415" cy="24" r="4" fill="#38BDF8" />
        </svg>
      );

    case 'cipher':
      return (
        <svg
          className="h-full w-full opacity-55"
          viewBox="0 0 480 210"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pat-cipher" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#pat-cipher)" strokeWidth="1.1">
            <path d="M350,20 L418,46 L418,108 Q418,158 350,190 Q282,158 282,108 L282,46 Z" />
            <path d="M350,42 L396,60 L396,104 Q396,142 350,166 Q304,142 304,104 L304,60 Z" opacity="0.6" />
            <path d="M120,70 H230 L256,96 H282" opacity="0.45" />
            <path d="M150,130 H245 L268,112 H282" opacity="0.35" />
            <path d="M418,74 H480" opacity="0.35" />
            <path d="M418,120 H460 L480,140" opacity="0.25" />
          </g>
          <polygon points="350,82 365,102 350,122 335,102" fill="#38BDF8" opacity="0.55" />
          <circle cx="230" cy="70" r="2.5" fill="#8B5CF6" />
          <circle cx="245" cy="130" r="2.5" fill="#38BDF8" />
        </svg>
      );

    case 'mac-club':
      return (
        <svg
          className="h-full w-full opacity-55"
          viewBox="0 0 480 210"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pat-mac" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#pat-mac)" strokeWidth="1.2">
            <path d="M0,130 C90,55 180,185 270,105 C355,30 420,145 480,85" />
            <path d="M0,155 C90,80 180,205 270,130 C355,55 420,170 480,110" opacity="0.5" />
            <polygon points="355,34 405,62 405,118 355,146 305,118 305,62" />
            <line x1="355" y1="34" x2="355" y2="90" opacity="0.55" />
            <line x1="305" y1="62" x2="355" y2="90" opacity="0.55" />
            <line x1="405" y1="62" x2="355" y2="90" opacity="0.55" />
          </g>
          <circle cx="355" cy="90" r="3.5" fill="#38BDF8" />
        </svg>
      );

    case 'mitaoe-aerospace':
      return (
        <svg
          className="h-full w-full opacity-60"
          viewBox="0 0 480 210"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pat-aero" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#pat-aero)" strokeWidth="1.2">
            <ellipse cx="350" cy="112" rx="140" ry="38" transform="rotate(-18 350 112)" />
            <ellipse cx="350" cy="112" rx="96" ry="26" transform="rotate(-18 350 112)" opacity="0.55" />
            <path d="M120,196 Q290,145 435,28" strokeDasharray="4 6" />
          </g>
          <polygon points="435,28 418,46 430,45 434,55" fill="#38BDF8" opacity="0.85" />
          <g fill="#F5F7FF" opacity="0.7">
            <circle cx="195" cy="48" r="1.5" />
            <circle cx="255" cy="30" r="1.8" />
            <circle cx="408" cy="156" r="1.5" />
            <circle cx="132" cy="88" r="1.2" />
          </g>
        </svg>
      );

    case 'robotics-club':
      return (
        <svg
          className="h-full w-full opacity-60"
          viewBox="0 0 480 210"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pat-robo" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#pat-robo)" strokeWidth="1.2">
            <circle cx="360" cy="105" r="76" strokeDasharray="10 6" />
            <circle cx="360" cy="105" r="52" />
            <circle cx="360" cy="105" r="24" stroke="#38BDF8" />
            <line x1="250" y1="105" x2="315" y2="105" opacity="0.5" />
            <line x1="405" y1="105" x2="470" y2="105" opacity="0.5" />
            <line x1="360" y1="12" x2="360" y2="55" opacity="0.5" />
            <path d="M130,145 H225 L260,115 H285" opacity="0.4" />
            <path d="M165,65 H240 L268,90 H290" opacity="0.35" />
          </g>
          <circle cx="360" cy="105" r="7" fill="#38BDF8" opacity="0.7" />
        </svg>
      );

    case 'developers-student-club':
      return (
        <svg
          className="h-full w-full opacity-55"
          viewBox="0 0 480 210"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pat-dsc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.75" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#pat-dsc)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="278,52 232,105 278,158" />
            <polyline points="418,52 464,105 418,158" />
            <line x1="366" y1="42" x2="330" y2="168" strokeOpacity="0.65" />
          </g>
          <polygon points="348,88 360,105 348,122 336,105" fill="#8B5CF6" opacity="0.55" />
          <g fill="#38BDF8" opacity="0.4">
            <circle cx="150" cy="52" r="2" />
            <circle cx="176" cy="52" r="2" />
            <circle cx="202" cy="52" r="2" />
            <circle cx="150" cy="78" r="2" />
            <circle cx="176" cy="78" r="2" />
            <circle cx="150" cy="104" r="2" />
          </g>
        </svg>
      );

    default:
      return (
        <svg
          className="h-full w-full opacity-50"
          viewBox="0 0 480 210"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g fill="none" stroke="#8B5CF6" strokeWidth="1.2" opacity="0.6">
            <circle cx="360" cy="105" r="70" />
            <circle cx="360" cy="105" r="42" stroke="#38BDF8" />
            <line x1="120" y1="160" x2="460" y2="40" opacity="0.35" />
          </g>
          <circle cx="360" cy="105" r="4" fill="#38BDF8" />
        </svg>
      );
  }
}

export function ClubCoverArtwork({
  name,
  slug,
  coverUrl,
  index,
  className = '',
}: {
  name: string;
  slug: string;
  coverUrl?: string;
  index?: number;
  className?: string;
}) {
  const [coverFailed, setCoverFailed] = useState(false);
  const accent = getClubAccent(slug, index);
  const showImage = Boolean(coverUrl) && !coverFailed;

  if (showImage) {
    return (
      <img
        src={coverUrl}
        alt={`${name} cover`}
        width={640}
        height={280}
        loading="lazy"
        onError={() => setCoverFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative h-full w-full overflow-hidden bg-gradient-to-br ${accent.coverGradient} ${className}`}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full"
        style={{
          background: `radial-gradient(circle, ${accent.glow} 0%, transparent 72%)`,
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-12 left-8 h-36 w-36 rounded-full opacity-60"
        style={{
          background: `radial-gradient(circle, ${accent.glow} 0%, transparent 70%)`,
        }}
      />
      <ClubPatternSvg slug={slug} />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
        style={{
          background: 'linear-gradient(to top, rgba(5,6,15,0.65) 0%, transparent 100%)',
        }}
      />
    </div>
  );
}
