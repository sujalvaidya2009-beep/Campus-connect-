import { LiveTechCanvas } from './LiveTechCanvas';

export type TechBackdropVariant = 'events' | 'clubs' | 'about' | 'admin' | 'default';

interface PaletteConfig {
  baseGradient: string;
  orbA: string;
  orbB: string;
  orbC: string;
  ribbonA: string;
  ribbonB: string;
}

const VARIANT_PALETTES: Record<TechBackdropVariant, PaletteConfig> = {
  events: {
    baseGradient:
      'linear-gradient(150deg, #060718 0%, #0d1033 46%, #130b2e 78%, #05060f 100%)',
    orbA: 'radial-gradient(circle, rgba(139, 92, 246, 0.42) 0%, rgba(109, 40, 217, 0.16) 40%, transparent 72%)',
    orbB: 'radial-gradient(circle, rgba(56, 189, 248, 0.30) 0%, rgba(14, 116, 144, 0.10) 45%, transparent 72%)',
    orbC: 'radial-gradient(circle, rgba(167, 139, 250, 0.24) 0%, transparent 68%)',
    ribbonA: 'rgba(139, 92, 246, 0.45)',
    ribbonB: 'rgba(56, 189, 248, 0.32)',
  },
  clubs: {
    baseGradient:
      'linear-gradient(145deg, #050819 0%, #091738 45%, #120d36 80%, #05060f 100%)',
    orbA: 'radial-gradient(circle, rgba(56, 189, 248, 0.34) 0%, rgba(37, 99, 235, 0.14) 44%, transparent 72%)',
    orbB: 'radial-gradient(circle, rgba(139, 92, 246, 0.38) 0%, rgba(91, 33, 182, 0.14) 44%, transparent 72%)',
    orbC: 'radial-gradient(circle, rgba(129, 140, 248, 0.26) 0%, transparent 70%)',
    ribbonA: 'rgba(56, 189, 248, 0.42)',
    ribbonB: 'rgba(139, 92, 246, 0.40)',
  },
  about: {
    baseGradient:
      'linear-gradient(155deg, #07061a 0%, #140f3a 44%, #091933 80%, #05060f 100%)',
    orbA: 'radial-gradient(circle, rgba(124, 58, 237, 0.40) 0%, rgba(76, 29, 149, 0.15) 42%, transparent 72%)',
    orbB: 'radial-gradient(circle, rgba(56, 189, 248, 0.26) 0%, rgba(15, 23, 42, 0.08) 45%, transparent 72%)',
    orbC: 'radial-gradient(circle, rgba(196, 181, 253, 0.20) 0%, transparent 68%)',
    ribbonA: 'rgba(167, 139, 250, 0.38)',
    ribbonB: 'rgba(56, 189, 248, 0.28)',
  },
  admin: {
    baseGradient:
      'linear-gradient(160deg, #05060f 0%, #0a1030 55%, #0f0a28 100%)',
    orbA: 'radial-gradient(circle, rgba(139, 92, 246, 0.26) 0%, transparent 70%)',
    orbB: 'radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, transparent 70%)',
    orbC: 'radial-gradient(circle, rgba(99, 102, 241, 0.16) 0%, transparent 70%)',
    ribbonA: 'rgba(139, 92, 246, 0.30)',
    ribbonB: 'rgba(56, 189, 248, 0.20)',
  },
  default: {
    baseGradient:
      'linear-gradient(160deg, #05060f 0%, #0a1030 52%, #110b2e 100%)',
    orbA: 'radial-gradient(circle, rgba(139, 92, 246, 0.30) 0%, transparent 70%)',
    orbB: 'radial-gradient(circle, rgba(56, 189, 248, 0.20) 0%, transparent 70%)',
    orbC: 'radial-gradient(circle, rgba(129, 140, 248, 0.18) 0%, transparent 70%)',
    ribbonA: 'rgba(139, 92, 246, 0.34)',
    ribbonB: 'rgba(56, 189, 248, 0.24)',
  },
};

const STAR_FIELD: ReadonlyArray<{ x: number; y: number; r: number; o: number; c: string }> = [
  { x: 92, y: 118, r: 1.4, o: 0.75, c: '#F5F7FF' },
  { x: 218, y: 74, r: 1.8, o: 0.65, c: '#38BDF8' },
  { x: 356, y: 192, r: 1.1, o: 0.5, c: '#F5F7FF' },
  { x: 488, y: 98, r: 1.5, o: 0.55, c: '#C4B5FD' },
  { x: 642, y: 146, r: 1.2, o: 0.45, c: '#F5F7FF' },
  { x: 785, y: 84, r: 1.9, o: 0.7, c: '#38BDF8' },
  { x: 924, y: 168, r: 1.3, o: 0.6, c: '#F5F7FF' },
  { x: 1094, y: 66, r: 1.7, o: 0.75, c: '#A78BFA' },
  { x: 1246, y: 132, r: 1.4, o: 0.7, c: '#38BDF8' },
  { x: 1378, y: 214, r: 1.2, o: 0.6, c: '#F5F7FF' },
  { x: 144, y: 408, r: 1.5, o: 0.55, c: '#A78BFA' },
  { x: 298, y: 516, r: 1.2, o: 0.45, c: '#F5F7FF' },
  { x: 438, y: 364, r: 1.1, o: 0.35, c: '#38BDF8' },
  { x: 1012, y: 412, r: 1.3, o: 0.45, c: '#F5F7FF' },
  { x: 1188, y: 488, r: 1.8, o: 0.6, c: '#38BDF8' },
  { x: 1336, y: 392, r: 1.5, o: 0.65, c: '#C4B5FD' },
  { x: 176, y: 712, r: 1.7, o: 0.65, c: '#38BDF8' },
  { x: 382, y: 786, r: 1.3, o: 0.5, c: '#F5F7FF' },
  { x: 690, y: 818, r: 1.5, o: 0.45, c: '#A78BFA' },
  { x: 968, y: 742, r: 1.4, o: 0.55, c: '#38BDF8' },
  { x: 1216, y: 794, r: 1.6, o: 0.6, c: '#F5F7FF' },
  { x: 1392, y: 692, r: 1.2, o: 0.5, c: '#A78BFA' },
];

export function TechBackdrop({ variant = 'default' }: { variant?: TechBackdropVariant }) {
  const palette = VARIANT_PALETTES[variant];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: palette.baseGradient }}
    >
      {/* Layered lush aurora orbs */}
      <div
        className="tech-orb-drift absolute -right-32 -top-36 h-[700px] w-[700px] rounded-full blur-2xl"
        style={{ background: palette.orbA }}
      />
      <div
        className="tech-orb-drift-slow absolute -bottom-44 -left-36 h-[680px] w-[680px] rounded-full blur-2xl"
        style={{ background: palette.orbB }}
      />
      <div
        className="absolute left-1/3 top-1/4 h-[520px] w-[520px] rounded-full blur-3xl opacity-80"
        style={{ background: palette.orbC }}
      />

      {/* Sweeping curved aurora silk light ribbons */}
      <div
        className="absolute -left-1/4 top-[14%] h-[340px] w-[150%] -rotate-6 rounded-[100%] blur-3xl opacity-45"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${palette.ribbonA} 32%, ${palette.ribbonB} 68%, transparent 100%)`,
        }}
      />
      <div
        className="absolute -left-1/4 bottom-[10%] h-[260px] w-[150%] rotate-3 rounded-[100%] blur-3xl opacity-35"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${palette.ribbonB} 35%, ${palette.ribbonA} 70%, transparent 100%)`,
        }}
      />

      {/* Fine precision coordinate grid with soft radial fade */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(167, 139, 250, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(167, 139, 250, 0.14) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage:
            'radial-gradient(ellipse 90% 85% at 50% 45%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.35) 75%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 85% at 50% 45%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.35) 75%, transparent 100%)',
        }}
      />

      {/* 3D illuminated perspective horizon grid */}
      <div
        className="absolute inset-x-0 bottom-0 h-[42vh] opacity-50"
        style={{
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, transparent 96%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, transparent 96%)',
        }}
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(56, 189, 248, 0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(139, 92, 246, 0.26) 1px, transparent 1px)',
            backgroundSize: '46px 26px',
            transform: 'perspective(460px) rotateX(64deg) scale(1.9)',
            transformOrigin: '50% 100%',
          }}
        />
      </div>

      {/* Luminous vector scene tailored per page */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="tb-grad-1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#6D28D9" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="tb-grad-2" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="tb-pulse" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="1" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Starlight bokeh dust */}
        {STAR_FIELD.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity={s.o} />
        ))}

        {/* Circuit buses with traveling signal pulses */}
        <path d="M0,180 H196 L248,232 H460" stroke="url(#tb-pulse)" strokeWidth="1.4" opacity="0.6" />
        <path
          d="M0,180 H196 L248,232 H460"
          stroke="#38BDF8"
          strokeWidth="2.2"
          strokeDasharray="42 260"
          className="tech-pulse-line"
        />
        <circle cx="460" cy="232" r="4" fill="#38BDF8" opacity="0.9" />

        <path d="M1440,695 H1184 L1126,637 H898" stroke="url(#tb-pulse)" strokeWidth="1.4" opacity="0.6" />
        <path
          d="M1440,695 H1184 L1126,637 H898"
          stroke="#C4B5FD"
          strokeWidth="2.2"
          strokeDasharray="46 280"
          className="tech-pulse-line-rev"
        />
        <circle cx="898" cy="637" r="4" fill="#A78BFA" opacity="0.9" />

        {/* EVENTS: Glowing orbital festival rings + celestial light rays + pulse wave */}
        {variant === 'events' ? (
          <g>
            <ellipse
              cx="1195"
              cy="245"
              rx="310"
              ry="105"
              transform="rotate(-22 1195 245)"
              stroke="url(#tb-grad-1)"
              strokeWidth="1.6"
              opacity="0.72"
            />
            <ellipse
              cx="1195"
              cy="245"
              rx="225"
              ry="72"
              transform="rotate(-22 1195 245)"
              stroke="url(#tb-grad-2)"
              strokeWidth="1.3"
              strokeDasharray="8 10"
              opacity="0.7"
            />
            <circle cx="1195" cy="245" r="145" stroke="#8B5CF6" strokeWidth="1" opacity="0.36" />
            <circle cx="1195" cy="245" r="78" stroke="#38BDF8" strokeWidth="1.2" opacity="0.45" />
            <circle cx="1195" cy="245" r="6" fill="#F5F7FF" opacity="0.9" />
            {/* Sound/telemetry waveform */}
            <path
              d="M0,705 C110,655 180,745 290,700 C400,655 480,750 610,695 C740,640 820,730 960,695"
              stroke="url(#tb-grad-1)"
              strokeWidth="1.5"
              opacity="0.52"
            />
            {/* Glowing diamond flare */}
            <path d="M1195,215 L1200,240 L1225,245 L1200,250 L1195,275 L1190,250 L1165,245 L1190,240 Z" fill="#F5F7FF" opacity="0.75" />
            <circle cx="1012" cy="182" r="4" fill="#38BDF8" opacity="0.85" />
            <circle cx="1352" cy="316" r="4.5" fill="#A78BFA" opacity="0.85" />
          </g>
        ) : null}

        {/* CLUBS: Radiant interconnected hexagonal community constellation */}
        {variant === 'clubs' ? (
          <g>
            <g stroke="url(#tb-grad-1)" strokeWidth="1.5" opacity="0.72">
              <polygon points="1165,86 1255,138 1255,242 1165,294 1075,242 1075,138" fill="rgba(139,92,246,0.06)" />
              <polygon points="1320,176 1410,228 1410,332 1320,384 1230,332 1230,228" fill="rgba(56,189,248,0.05)" opacity="0.75" />
              <polygon points="1010,176 1100,228 1100,332 1010,384 920,332 920,228" fill="rgba(139,92,246,0.04)" opacity="0.6" />
              <polygon points="215,495 290,538 290,624 215,667 140,624 140,538" fill="rgba(56,189,248,0.05)" opacity="0.58" />
            </g>
            <g stroke="url(#tb-grad-2)" strokeWidth="1.15" opacity="0.55">
              <line x1="290" y1="538" x2="480" y2="455" />
              <line x1="480" y1="455" x2="620" y2="520" />
              <line x1="920" y1="332" x2="770" y2="395" />
              <line x1="1075" y1="138" x2="930" y2="78" />
            </g>
            <g>
              <circle cx="1165" cy="86" r="5" fill="#38BDF8" />
              <circle cx="1255" cy="138" r="4.5" fill="#A78BFA" />
              <circle cx="1165" cy="294" r="4.5" fill="#38BDF8" />
              <circle cx="1075" cy="242" r="4" fill="#F5F7FF" />
              <circle cx="1320" cy="384" r="4" fill="#A78BFA" />
              <circle cx="290" cy="538" r="4.5" fill="#38BDF8" />
              <circle cx="480" cy="455" r="3.5" fill="#A78BFA" />
              <circle cx="215" cy="667" r="4" fill="#F5F7FF" opacity="0.8" />
            </g>
          </g>
        ) : null}

        {/* ABOUT: Luminous isometric architectural prism & golden drafting rings */}
        {variant === 'about' ? (
          <g>
            <circle cx="1175" cy="275" r="220" stroke="url(#tb-grad-2)" strokeWidth="1.2" strokeDasharray="10 10" opacity="0.6" />
            <circle cx="1175" cy="275" r="158" stroke="url(#tb-grad-1)" strokeWidth="1.4" opacity="0.65" />
            <circle cx="1175" cy="275" r="96" stroke="#38BDF8" strokeWidth="1" opacity="0.45" />
            {/* Isometric glass cube blueprint */}
            <g stroke="url(#tb-grad-1)" strokeWidth="1.5" opacity="0.72">
              <polygon points="1175,135 1295,205 1295,345 1175,415 1055,345 1055,205" fill="rgba(139,92,246,0.06)" />
              <line x1="1175" y1="135" x2="1175" y2="275" />
              <line x1="1055" y1="205" x2="1175" y2="275" />
              <line x1="1295" y1="205" x2="1175" y2="275" />
              <line x1="1175" y1="275" x2="1175" y2="415" strokeOpacity="0.5" />
            </g>
            {/* Glowing center core */}
            <circle cx="1175" cy="275" r="7" fill="#38BDF8" opacity="0.9" />
            <path d="M1175,248 L1179,271 L1202,275 L1179,279 L1175,302 L1171,279 L1148,275 L1171,271 Z" fill="#F5F7FF" opacity="0.65" />
            {/* Subtle bottom-left architectural fan arcs */}
            <circle cx="110" cy="760" r="185" stroke="#8B5CF6" strokeWidth="1" strokeOpacity="0.32" />
            <circle cx="110" cy="760" r="125" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.28" strokeDasharray="5 8" />
          </g>
        ) : null}

        {/* ADMIN: Sleek telemetry brackets */}
        {variant === 'admin' ? (
          <g opacity="0.55">
            <path d="M40,120 V82 H78" stroke="#38BDF8" strokeWidth="1.6" />
            <path d="M1400,120 V82 H1362" stroke="#8B5CF6" strokeWidth="1.6" />
            <path d="M40,780 V818 H78" stroke="#8B5CF6" strokeWidth="1.6" />
            <path d="M1400,780 V818 H1362" stroke="#38BDF8" strokeWidth="1.6" />
            <circle cx="1265" cy="190" r="130" stroke="#8B5CF6" strokeWidth="1.1" strokeDasharray="6 10" />
          </g>
        ) : null}

        {/* Minimal corner HUD ticks */}
        <g stroke="#F5F7FF" strokeOpacity="0.24" strokeWidth="1">
          <path d="M28,108 H46 M28,108 V126" />
          <path d="M1412,108 H1394 M1412,108 V126" />
        </g>
      </svg>

      {/* Center legibility veil keeping text & glass cards crisp (minimum contrast ≥ 7:1) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 44%, rgba(5, 6, 15, 0.22) 0%, rgba(5, 6, 15, 0.58) 100%)',
        }}
      />

      {/* Live interactive 60fps particle constellation + expanding pulse waves + cursor filaments */}
      <LiveTechCanvas variant={variant} />
    </div>
  );
}
