import { VehicleMode } from '../types/map';

export class SoundSystem {
  private ctx: AudioContext | null = null;
  public muted = false;
  public radioOn = false;
  private radioTimer: number | null = null;
  private chordStep = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainVal = 0.08,
    delaySec = 0,
    endFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore Web Audio autoplay restrictions
    }
  }

  public playClick(): void {
    this.playTone(740, 0.055, 'triangle', 0.05);
  }

  public playPickup(): void {
    this.playTone(659.25, 0.09, 'triangle', 0.075, 0);
    this.playTone(987.77, 0.16, 'triangle', 0.085, 0.07);
  }

  public playHorn(mode: Exclude<VehicleMode, 'foot'>): void {
    if (mode === 'bike') {
      this.playTone(1046.5, 0.12, 'sine', 0.07, 0);
      this.playTone(1567.98, 0.16, 'sine', 0.06, 0.04);
    } else {
      this.playTone(420, 0.14, 'sawtooth', 0.045, 0);
      this.playTone(525, 0.14, 'sawtooth', 0.045, 0);
    }
  }

  public playSms(): void {
    this.playTone(880, 0.08, 'sine', 0.07, 0);
    this.playTone(1318.5, 0.15, 'sine', 0.075, 0.08);
  }

  public playMissionPassed(): void {
    const notes = [261.63, 329.63, 392.0, 523.25];
    notes.forEach((f, idx) => {
      this.playTone(f, idx === 3 ? 0.42 : 0.15, 'triangle', 0.09, idx * 0.11);
      this.playTone(f * 2, idx === 3 ? 0.42 : 0.15, 'sine', 0.04, idx * 0.11);
    });
  }

  public playAlertWhistle(): void {
    this.playTone(1560, 0.12, 'sine', 0.065, 0, 2050);
    this.playTone(1640, 0.14, 'sine', 0.065, 0.16, 2120);
  }

  public playBusted(): void {
    this.playTone(220, 0.18, 'sawtooth', 0.07, 0, 140);
    this.playTone(146.8, 0.25, 'sawtooth', 0.075, 0.16, 82.4);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted && this.radioOn) {
      this.stopRadioTimer();
    } else if (!muted && this.radioOn) {
      this.startRadioTimer();
    }
  }

  public toggleRadio(on: boolean): void {
    this.radioOn = on;
    if (on && !this.muted) {
      this.playRadioBar();
      this.startRadioTimer();
    } else {
      this.stopRadioTimer();
    }
  }

  private startRadioTimer(): void {
    this.stopRadioTimer();
    this.radioTimer = window.setInterval(() => {
      if (this.radioOn && !this.muted) {
        this.playRadioBar();
      }
    }, 2200);
  }

  private stopRadioTimer(): void {
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
  }

  private playRadioBar(): void {
    const chords = [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
    ];
    const chord = chords[this.chordStep % chords.length];
    this.chordStep++;
    chord.forEach((f, idx) => {
      this.playTone(f, 1.5, 'sine', 0.018, idx * 0.18);
    });
  }
}
