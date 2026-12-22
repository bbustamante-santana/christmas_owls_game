import { loadSave } from '../persistence/storage';

type Wave = OscillatorType;

class AudioEngineImpl {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicGain: GainNode | null = null;
  private started = false;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  unlock(): void {
    this.ensure();
    if (!this.started) {
      this.started = true;
      this.syncMusic();
    }
  }

  private tone(freq: number, duration: number, type: Wave, volume: number, slide = 0): void {
    const settings = loadSave().settings;
    if (!settings.sfx) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume * settings.sfxVolume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  click(): void {
    this.tone(520, 0.08, 'triangle', 0.08);
  }

  stretch(): void {
    this.tone(180, 0.06, 'sawtooth', 0.03, 40);
  }

  launch(): void {
    this.tone(240, 0.18, 'square', 0.07, 220);
  }

  impact(kind: 'wood' | 'ice' | 'gift' | 'stone' | 'teacher' | 'owl'): void {
    if (kind === 'ice') this.tone(880, 0.16, 'triangle', 0.07, -300);
    else if (kind === 'stone') this.tone(90, 0.18, 'square', 0.08, -20);
    else if (kind === 'teacher') this.tone(160, 0.22, 'sawtooth', 0.08, -80);
    else if (kind === 'gift') this.tone(420, 0.14, 'triangle', 0.07, 80);
    else this.tone(200, 0.12, 'square', 0.06, -60);
  }

  ability(kind: string): void {
    if (kind === 'blue') this.tone(980, 0.28, 'sine', 0.08, -400);
    else if (kind === 'elf') this.tone(640, 0.2, 'triangle', 0.08, 200);
    else if (kind === 'reindeer') this.tone(300, 0.22, 'sawtooth', 0.07, 260);
    else this.tone(120, 0.24, 'square', 0.09, -40);
  }

  win(): void {
    [523, 659, 784, 1046].forEach((freq, i) => {
      window.setTimeout(() => this.tone(freq, 0.22, 'triangle', 0.08), i * 120);
    });
  }

  lose(): void {
    [320, 260, 200].forEach((freq, i) => {
      window.setTimeout(() => this.tone(freq, 0.24, 'sawtooth', 0.06), i * 140);
    });
  }

  syncMusic(): void {
    const settings = loadSave().settings;
    if (!settings.music) {
      this.stopMusic();
      return;
    }
    if (this.musicTimer != null) return;
    const ctx = this.ensure();
    if (!ctx) return;
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0.045 * settings.musicVolume;
    this.musicGain.connect(ctx.destination);
    const notes = [392, 494, 587, 494, 440, 523, 659, 523];
    let step = 0;
    const play = () => {
      if (!this.musicGain || !this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = notes[step % notes.length];
      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(1, this.ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.42);
      osc.connect(gain).connect(this.musicGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.45);
      step += 1;
    };
    play();
    this.musicTimer = window.setInterval(play, 460);
  }

  stopMusic(): void {
    if (this.musicTimer != null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicGain?.disconnect();
    this.musicGain = null;
  }

  refreshVolumes(): void {
    this.stopMusic();
    this.syncMusic();
  }
}

export const AudioEngine = new AudioEngineImpl();
