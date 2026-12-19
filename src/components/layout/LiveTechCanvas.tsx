import { useEffect, useRef } from 'react';
import type { TechBackdropVariant } from './TechBackdrop';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: 'violet' | 'cyan' | 'white';
  phase: number;
}

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  hue: 'violet' | 'cyan';
  lineWidth: number;
}

interface ShootingComet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  hue: 'violet' | 'cyan';
}

function particleRgb(hue: Particle['hue']): string {
  if (hue === 'cyan') return '56, 189, 248';
  if (hue === 'violet') return '139, 92, 246';
  return '245, 247, 255';
}

export function LiveTechCanvas({ variant }: { variant: TechBackdropVariant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let reducedMotion = false;
    try {
      reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      reducedMotion = false;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isDisposed = false;

    const pointer = { x: -9999, y: -9999, active: false };
    let particles: Particle[] = [];
    const pulses: PulseWave[] = [];
    const comets: ShootingComet[] = [];
    let lastPulseTime = 0;
    let lastCometTime = 0;

    const setup = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width < 768;
      const baseCount =
        variant === 'clubs'
          ? isMobile ? 42 : 84
          : variant === 'events'
            ? isMobile ? 38 : 76
            : variant === 'about'
              ? isMobile ? 34 : 66
              : isMobile ? 26 : 48;

      const speed = variant === 'clubs' ? 0.62 : variant === 'events' ? 0.54 : 0.40;
      const palette: readonly Particle['hue'][] =
        variant === 'clubs'
          ? ['cyan', 'violet', 'violet', 'cyan', 'white']
          : variant === 'events'
            ? ['violet', 'cyan', 'violet', 'white', 'cyan']
            : ['violet', 'white', 'cyan'];

      particles = Array.from({ length: baseCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speed * 2,
        vy: (Math.random() - 0.5) * speed * 2,
        radius: 1.5 + Math.random() * 2.2,
        hue: palette[i % palette.length] ?? 'violet',
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const drawAuroraWaves = (time: number) => {
      const waveConfigs = [
        {
          yBase: height * 0.34,
          amp: 46,
          freq: 0.0028,
          speed: 0.00055,
          color: 'rgba(139, 92, 246, 0.14)',
        },
        {
          yBase: height * 0.62,
          amp: 58,
          freq: 0.0022,
          speed: -0.00042,
          color: 'rgba(56, 189, 248, 0.11)',
        },
      ];

      for (const w of waveConfigs) {
        ctx.beginPath();
        ctx.moveTo(0, w.yBase);
        const step = 36;
        for (let x = 0; x <= width + step; x += step) {
          const y =
            w.yBase +
            Math.sin(x * w.freq + time * w.speed) * w.amp +
            Math.cos(x * w.freq * 0.5 - time * w.speed * 1.4) * (w.amp * 0.42);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, w.yBase - w.amp, 0, w.yBase + w.amp + 140);
        grad.addColorStop(0, w.color);
        grad.addColorStop(1, 'rgba(5, 6, 15, 0)');
        ctx.fillStyle = grad;
        ctx.fill();
      }
    };

    const spawnComet = () => {
      const fromTop = Math.random() > 0.45;
      const startX = fromTop ? Math.random() * width * 0.85 : -40;
      const startY = fromTop ? -30 : Math.random() * height * 0.5;
      const angle = (Math.PI / 180) * (20 + Math.random() * 24);
      const speed = 7 + Math.random() * 4.5;
      comets.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 90 + Math.random() * 75,
        life: 0,
        maxLife: 70 + Math.random() * 40,
        hue: Math.random() > 0.45 ? 'cyan' : 'violet',
      });
    };

    const drawFrame = (timestamp: number) => {
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotion) {
        drawAuroraWaves(timestamp);
      }

      const maxDist = width < 768 ? 120 : variant === 'clubs' ? 168 : 152;
      const pointerDist = width < 768 ? 140 : 225;

      // Ambient shooting data comets
      if (!reducedMotion) {
        const cometInterval = variant === 'events' ? 1700 : 2300;
        if (timestamp - lastCometTime > cometInterval && comets.length < 3) {
          lastCometTime = timestamp;
          spawnComet();
        }

        for (let i = comets.length - 1; i >= 0; i -= 1) {
          const c = comets[i];
          if (!c) continue;
          c.x += c.vx;
          c.y += c.vy;
          c.life += 1;
          const progress = c.life / c.maxLife;
          if (progress >= 1 || c.x > width + 200 || c.y > height + 200) {
            comets.splice(i, 1);
            continue;
          }
          const alpha = Math.sin(progress * Math.PI) * 0.85;
          const tailX = c.x - (c.vx / Math.hypot(c.vx, c.vy)) * c.length;
          const tailY = c.y - (c.vy / Math.hypot(c.vx, c.vy)) * c.length;
          const rgb = c.hue === 'cyan' ? '56, 189, 248' : '167, 139, 250';
          const grad = ctx.createLinearGradient(tailX, tailY, c.x, c.y);
          grad.addColorStop(0, `rgba(${rgb}, 0)`);
          grad.addColorStop(0.75, `rgba(${rgb}, ${alpha * 0.65})`);
          grad.addColorStop(1, `rgba(245, 247, 255, ${alpha})`);
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(c.x, c.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(c.x, c.y, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 247, 255, ${alpha})`;
          ctx.fill();
        }
      }

      // Live expanding radar / click shockwave rings
      if (!reducedMotion) {
        const pulseInterval = variant === 'events' ? 1900 : 2800;
        if (timestamp - lastPulseTime > pulseInterval) {
          lastPulseTime = timestamp;
          const originX = variant === 'events' ? width * 0.82 : variant === 'clubs' ? width * 0.78 : width * 0.8;
          const originY = variant === 'events' ? height * 0.27 : height * 0.30;
          pulses.push({
            x: originX,
            y: originY,
            radius: 14,
            maxRadius: Math.min(width, height) * 0.62,
            alpha: 0.56,
            hue: variant === 'clubs' ? 'cyan' : 'violet',
            lineWidth: 1.6,
          });
        }

        for (let i = pulses.length - 1; i >= 0; i -= 1) {
          const wave = pulses[i];
          if (!wave) continue;
          wave.radius += 1.65;
          wave.alpha *= 0.988;
          if (wave.radius >= wave.maxRadius || wave.alpha < 0.015) {
            pulses.splice(i, 1);
            continue;
          }
          const rgb = wave.hue === 'cyan' ? '56, 189, 248' : '139, 92, 246';
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rgb}, ${wave.alpha})`;
          ctx.lineWidth = wave.lineWidth;
          ctx.stroke();
        }
      }

      // Strong vivid cursor energy halo
      if (pointer.active && !reducedMotion) {
        const halo = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          pointerDist,
        );
        halo.addColorStop(0, 'rgba(139, 92, 246, 0.30)');
        halo.addColorStop(0.38, 'rgba(56, 189, 248, 0.14)');
        halo.addColorStop(1, 'rgba(5, 6, 15, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, pointerDist, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update and render glowing neural nodes
      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
          if (p.y < -12) p.y = height + 12;
          if (p.y > height + 12) p.y = -12;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < 120) {
              const force = (120 - dist) / 120;
              p.x += (dx / dist) * force * 0.9;
              p.y += (dy / dist) * force * 0.9;
            }
          }
        }

        const twinkle = reducedMotion ? 0.8 : 0.58 + Math.sin(timestamp * 0.0028 + p.phase) * 0.38;
        const rgb = particleRgb(p.hue);

        // Soft glowing outer aura
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${twinkle * 0.22})`;
        ctx.fill();

        // Crisp bright core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, twinkle)})`;
        ctx.fill();
      }

      // Luminous proximity web + cursor magnetic filaments
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        if (!a) continue;

        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          if (!b) continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.38;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              a.hue === 'cyan' || b.hue === 'cyan'
                ? `rgba(56, 189, 248, ${alpha})`
                : `rgba(139, 92, 246, ${alpha})`;
            ctx.lineWidth = 1.05;
            ctx.stroke();
          }
        }

        if (pointer.active && !reducedMotion) {
          const dx = a.x - pointer.x;
          const dy = a.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointerDist) {
            const alpha = (1 - dist / pointerDist) * 0.78;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle =
              a.hue === 'cyan'
                ? `rgba(56, 189, 248, ${alpha})`
                : `rgba(196, 181, 253, ${alpha})`;
            ctx.lineWidth = 1.3;
            ctx.stroke();
          }
        }
      }
    };

    const tick = (timestamp: number) => {
      if (isDisposed || document.hidden) return;
      drawFrame(timestamp);
      rafId = window.requestAnimationFrame(tick);
    };

    const handleResize = () => {
      setup();
      if (reducedMotion) drawFrame(0);
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (reducedMotion) return;
      pulses.push({
        x: event.clientX,
        y: event.clientY,
        radius: 10,
        maxRadius: 240,
        alpha: 0.72,
        hue: 'cyan',
        lineWidth: 2,
      });
      // Slight radial scatter burst around click
      for (const p of particles) {
        const dx = p.x - event.clientX;
        const dy = p.y - event.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 160) {
          const push = ((160 - dist) / 160) * 2.2;
          p.vx += (dx / dist) * push * 0.25;
          p.vy += (dy / dist) * push * 0.25;
          const mag = Math.hypot(p.vx, p.vy);
          if (mag > 1.8) {
            p.vx = (p.vx / mag) * 1.8;
            p.vy = (p.vy / mag) * 1.8;
          }
        }
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else if (!reducedMotion && !isDisposed) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    setup();
    if (reducedMotion) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
