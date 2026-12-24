// Crisp, tactile Web Audio API sound effects (zero external dependencies)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.08,
    delay: number = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public tap() {
    this.playTone(520, 0.045, 'triangle', 0.04);
  }

  public correct() {
    this.playTone(587.33, 0.09, 'sine', 0.08, 0);     // D5
    this.playTone(880, 0.14, 'sine', 0.09, 0.07);     // A5
  }

  public wrong() {
    this.playTone(240, 0.12, 'sawtooth', 0.05, 0);
    this.playTone(195, 0.16, 'sawtooth', 0.05, 0.09);
  }

  public hitBoss() {
    this.playTone(440, 0.08, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.1, 0.06);
    this.playTone(987.77, 0.16, 'sine', 0.1, 0.12);
  }

  public victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, 'sine', 0.09, i * 0.09);
    });
  }

  public eliminate() {
    this.playTone(392, 0.06, 'sine', 0.04, 0);
  }

  public chime() {
    // Crisp, pleasant "cring / kling" bell chime for purchase notification
    this.playTone(1318.5, 0.14, 'sine', 0.045, 0);    // E6
    this.playTone(1760.0, 0.24, 'sine', 0.05, 0.07);  // A6
  }
}

export const sound = new SoundEngine();
