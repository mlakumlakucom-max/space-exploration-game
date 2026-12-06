// Synthesised sound effects with the Web Audio API — no audio files,
// everything is generated at run time. Thrust hum, scan ping, pickup
// blip, discovery chime, damage thud and the win fanfare.
export function createSound() {
  const sound = {
    ctx: null,
    muted: false,
    thrustNodes: null,
    ensure() {
      if (!this.ctx) {
        try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AudioContext();
        } catch {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, dur, type, gainValue, slideTo) {
      const ctx = this.ensure();
      if (!ctx || this.muted) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
      gain.gain.setValueAtTime(gainValue || 0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    },
    pickup() { this.tone(660, 0.12, 'triangle', 0.14, 990); },
    scanTick() { this.tone(1180, 0.06, 'sine', 0.07); },
    scanDone() {
      this.tone(523, 0.14, 'triangle', 0.14);
      setTimeout(() => this.tone(659, 0.14, 'triangle', 0.14), 110);
      setTimeout(() => this.tone(784, 0.28, 'triangle', 0.16), 220);
    },
    damage() { this.tone(140, 0.25, 'sawtooth', 0.16, 60); },
    refuel() { this.tone(440, 0.1, 'sine', 0.08, 660); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, 'triangle', 0.15), i * 140));
    },
    lose() { this.tone(330, 0.5, 'sawtooth', 0.12, 110); },
    setThrust(on) {
      const ctx = this.ensure();
      if (!ctx) return;
      if (on && !this.muted && !this.thrustNodes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 52;
        gain.gain.value = 0.035;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start();
        this.thrustNodes = { osc, gain };
      } else if (!on && this.thrustNodes) {
        try { this.thrustNodes.osc.stop(); } catch { /* already stopped */ }
        this.thrustNodes = null;
      }
      if (this.thrustNodes) this.thrustNodes.gain.gain.value = this.muted ? 0 : 0.035;
    },
    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) this.setThrust(false);
      return this.muted;
    },
  };
  return sound;
}
