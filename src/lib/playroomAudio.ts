"use client";

type SoundEffect =
  | "click"
  | "flip"
  | "match"
  | "correct"
  | "wrong"
  | "catch"
  | "obstacle"
  | "unlock"
  | "win";

class PlayroomAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined" || this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    gainValue = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public play(effect: SoundEffect) {
    if (this.muted) return;

    switch (effect) {
      case "click":
        this.tone(520, 0.07, "sine", 0.05);
        break;
      case "flip":
        this.tone(420, 0.09, "triangle", 0.055);
        break;
      case "match":
        this.tone(587.33, 0.14, "sine", 0.07, 0);
        this.tone(880, 0.22, "sine", 0.07, 0.08);
        break;
      case "correct":
        this.tone(523.25, 0.14, "sine", 0.07, 0);
        this.tone(659.25, 0.18, "sine", 0.07, 0.08);
        break;
      case "wrong":
        this.tone(240, 0.14, "triangle", 0.06, 0);
        this.tone(190, 0.2, "triangle", 0.05, 0.09);
        break;
      case "catch":
        this.tone(698.46, 0.11, "sine", 0.065, 0);
        this.tone(932.33, 0.15, "sine", 0.055, 0.05);
        break;
      case "obstacle":
        this.tone(155, 0.22, "sawtooth", 0.045, 0);
        break;
      case "unlock":
        this.tone(523.25, 0.15, "sine", 0.07, 0);
        this.tone(659.25, 0.15, "sine", 0.07, 0.08);
        this.tone(783.99, 0.28, "sine", 0.08, 0.16);
        break;
      case "win":
        this.tone(523.25, 0.16, "sine", 0.07, 0);
        this.tone(659.25, 0.16, "sine", 0.07, 0.1);
        this.tone(783.99, 0.18, "sine", 0.07, 0.2);
        this.tone(1046.5, 0.42, "sine", 0.085, 0.3);
        break;
    }
  }
}

export const playroomAudio = new PlayroomAudioEngine();
