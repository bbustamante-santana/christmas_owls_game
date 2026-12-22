import { loadSave } from '../persistence/storage';
import {
  MENU_CAROL,
  TUTORIAL_CAROL,
  carolForLevel,
  midiToFreq,
  type Carol,
  type CarolNote,
} from './carols';
import type { LevelDef } from '../game/types';

type Wave = OscillatorType;

class AudioEngineImpl {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicGain: GainNode | null = null;
  private started = false;
  private currentCarol: Carol | null = null;
  private melodyStep = 0;
  private bassStep = 0;
  private nextMelodyTime = 0;
  private nextBassTime = 0;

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

  playMenuMusic(): void {
    this.playCarol(MENU_CAROL);
  }

  playTutorialMusic(): void {
    this.playCarol(TUTORIAL_CAROL);
  }

  playLevelMusic(level: LevelDef, tutorial = false): void {
    if (tutorial) {
      this.playTutorialMusic();
      return;
    }
    this.playCarol(carolForLevel(level.index, Boolean(level.generated), level.seed ?? 0));
  }

  getMusicState(): { playing: boolean; id: string | null; name: string | null } {
    return {
      playing: this.musicTimer != null,
      id: this.currentCarol?.id ?? null,
      name: this.currentCarol?.name ?? null,
    };
  }

  syncMusic(): void {
    const settings = loadSave().settings;
    if (!settings.music) {
      this.stopMusic();
      return;
    }
    if (this.musicTimer != null) {
      this.applyMusicVolume();
      return;
    }
    this.playCarol(this.currentCarol ?? MENU_CAROL, true);
  }

  private playCarol(carol: Carol, force = false): void {
    const settings = loadSave().settings;
    const sameTrack = this.currentCarol?.id === carol.id;
    this.currentCarol = carol;
    if (!settings.music) {
      this.stopMusic(false);
      return;
    }
    if (!force && this.musicTimer != null && sameTrack) {
      this.applyMusicVolume();
      return;
    }
    this.stopMusic(false);
    const ctx = this.ensure();
    if (!ctx) return;
    this.musicGain = ctx.createGain();
    this.applyMusicVolume();
    this.musicGain.connect(ctx.destination);
    this.melodyStep = 0;
    this.bassStep = 0;
    this.nextMelodyTime = ctx.currentTime + 0.05;
    this.nextBassTime = ctx.currentTime + 0.05;
    this.schedule();
    this.musicTimer = window.setInterval(() => this.schedule(), 40);
  }

  private applyMusicVolume(): void {
    if (!this.musicGain) return;
    const settings = loadSave().settings;
    this.musicGain.gain.value = 0.11 * settings.musicVolume;
  }

  private schedule(): void {
    const ctx = this.ctx;
    const carol = this.currentCarol;
    if (!ctx || !carol || !this.musicGain) return;
    const beat = 60 / carol.bpm;
    while (this.nextMelodyTime < ctx.currentTime + 0.25) {
      const note = carol.melody[this.melodyStep % carol.melody.length];
      this.playNote(note, this.nextMelodyTime, beat, 'triangle', 0.55, 0);
      if (note.midi > 0) this.playNote(note, this.nextMelodyTime, beat, 'sine', 0.12, 12);
      this.nextMelodyTime += note.beats * beat;
      this.melodyStep += 1;
    }
    while (this.nextBassTime < ctx.currentTime + 0.25) {
      const note = carol.bass[this.bassStep % carol.bass.length];
      this.playNote(note, this.nextBassTime, beat, 'sine', 0.28, 0);
      this.nextBassTime += note.beats * beat;
      this.bassStep += 1;
    }
  }

  private playNote(
    note: CarolNote,
    when: number,
    beat: number,
    type: Wave,
    volume: number,
    octaveShift: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain || note.midi <= 0) return;
    const freq = midiToFreq(note.midi + octaveShift);
    const duration = Math.max(0.08, note.beats * beat * 0.92);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(volume, when + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(gain).connect(this.musicGain);
    osc.start(when);
    osc.stop(when + duration + 0.02);
  }

  stopMusic(clearCarol = true): void {
    if (this.musicTimer != null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicGain?.disconnect();
    this.musicGain = null;
    if (clearCarol) this.currentCarol = null;
  }

  refreshVolumes(): void {
    const settings = loadSave().settings;
    if (!settings.music) {
      this.stopMusic(false);
      return;
    }
    if (this.musicTimer != null) {
      this.applyMusicVolume();
      return;
    }
    this.syncMusic();
  }
}

export const AudioEngine = new AudioEngineImpl();
