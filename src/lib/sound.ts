import { safeLocalGet, safeLocalSet } from './storage';

export type SoundName = 'open' | 'click' | 'hover' | 'toggle';
export type SoundPreference = 'on' | 'off';

const SOUND_STORAGE_KEY = 'cc:sound';
const HOVER_THROTTLE_MS = 120;

interface AudioWindow extends Window {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastHoverTime = 0;
  private buffers = new Map<SoundName, AudioBuffer>();
  private optionalFiles: Partial<Record<SoundName, string>> = {};
  private visibilityListenerAttached = false;

  constructor() {
    const saved = safeLocalGet(SOUND_STORAGE_KEY);
    this.enabled = saved === 'on';
  }

  public getSavedPreference(): SoundPreference | null {
    const saved = safeLocalGet(SOUND_STORAGE_KEY);
    if (saved === 'on' || saved === 'off') return saved;
    return null;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean, persist = true): void {
    this.enabled = next;
    if (persist) {
      safeLocalSet(SOUND_STORAGE_KEY, next ? 'on' : 'off');
    }
    if (next) {
      this.ensureContext();
    } else if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => undefined);
    }
  }

  public registerAudioFiles(files: Partial<Record<SoundName, string>>): void {
    this.optionalFiles = { ...this.optionalFiles, ...files };
  }

  public unlockFromGesture(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    this.attachVisibilityHandler();
  }

  public play(name: SoundName, options?: { toggleOn?: boolean; ignoreDisabled?: boolean }): void {
    if (!this.enabled && !options?.ignoreDisabled) return;

    if (name === 'hover') {
      if (!this.isFinePointer()) return;
      const now = Date.now();
      if (now - this.lastHoverTime < HOVER_THROTTLE_MS) return;
      this.lastHoverTime = now;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }

    const customBuffer = this.buffers.get(name);
    if (customBuffer) {
      this.playBuffer(ctx, customBuffer, name);
      return;
    }

    const optionalUrl = this.optionalFiles[name];
    if (optionalUrl) {
      void this.loadOptionalFile(ctx, name, optionalUrl);
    }

    try {
      switch (name) {
        case 'open':
          this.synthOpen(ctx);
          break;
        case 'click':
          this.synthClick(ctx);
          break;
        case 'hover':
          this.synthHover(ctx);
          break;
        case 'toggle':
          this.synthToggle(ctx, options?.toggleOn ?? true);
          break;
      }
    } catch {
      // Audio synthesis must never break UI interaction
    }
  }

  public dispose(): void {
    if (this.visibilityListenerAttached) {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      this.visibilityListenerAttached = false;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }

  private isFinePointer(): boolean {
    try {
      return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    } catch {
      return false;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      const win = window as AudioWindow;
      const AudioCtor = win.AudioContext ?? win.webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private attachVisibilityHandler(): void {
    if (this.visibilityListenerAttached) return;
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.visibilityListenerAttached = true;
  }

  private handleVisibilityChange = (): void => {
    if (!this.ctx) return;
    if (document.hidden && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => undefined);
    } else if (!document.hidden && this.enabled && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
  };

  private async loadOptionalFile(ctx: AudioContext, name: SoundName, url: string): Promise<void> {
    if (this.buffers.has(name)) return;
    try {
      const response = await fetch(url);
      if (!response.ok) return;
      const arrayBuffer = await response.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuffer);
      this.buffers.set(name, decoded);
    } catch {
      // Silently fall back to synthesized sound
    }
  }

  private playBuffer(ctx: AudioContext, buffer: AudioBuffer, name: SoundName): void {
    try {
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = name === 'open' ? 0.12 : name === 'hover' ? 0.02 : 0.05;
      source.connect(gain);
      gain.connect(ctx.destination);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
      };
      source.start();
    } catch {
      // Ignore audio playback errors
    }
  }

  // Soft rising two-note shimmer, ~1.2 s, peak gain 0.12
  private synthOpen(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const notes = [
      { freq: 392, start: 0, dur: 0.9, peak: 0.08 },
      { freq: 587.33, start: 0.18, dur: 1.02, peak: 0.12 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.start);
      osc.frequency.exponentialRampToValueAtTime(note.freq * 1.015, now + note.start + note.dur);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(note.peak, now + note.start + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.02);
    }
  }

  // 60 ms soft tick, gain 0.05
  private synthClick(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.065);
  }

  // 30 ms very quiet tick, gain 0.02
  private synthHover(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.03);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.02, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.035);
  }

  // Short up/down blip
  private synthToggle(ctx: AudioContext, toggleOn: boolean): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = toggleOn ? 420 : 580;
    const endFreq = toggleOn ? 640 : 380;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.09);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.12);
  }
}

export const soundManager = new SoundManager();
