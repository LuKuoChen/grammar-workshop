let audioCtx: AudioContext | null = null;

function ensureContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.06,
  delaySec = 0,
  endFreq?: number,
): void {
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function playClick(enabled: boolean): void {
  if (!enabled) return;
  playTone(520, 0.04, 'triangle', 0.045, 0, 320);
}

export function playClamp(enabled: boolean): void {
  if (!enabled) return;
  playTone(260, 0.06, 'square', 0.035, 0, 140);
  playTone(720, 0.05, 'triangle', 0.03, 0.03);
}

export function playOk(enabled: boolean, streak = 1): void {
  if (!enabled) return;
  const semitoneBoost = Math.min(streak, 7);
  const base = 440 * Math.pow(2, semitoneBoost / 12);
  playTone(base, 0.11, 'triangle', 0.065, 0);
  playTone(base * 1.25, 0.14, 'triangle', 0.06, 0.065);
  playTone(base * 1.5, 0.18, 'sine', 0.05, 0.12);
}

export function playErr(enabled: boolean): void {
  if (!enabled) return;
  playTone(175, 0.16, 'sawtooth', 0.055, 0, 110);
  playTone(130, 0.18, 'square', 0.035, 0.06, 85);
}

export function playFurnaceWarn(enabled: boolean): void {
  if (!enabled) return;
  playTone(300, 0.14, 'sawtooth', 0.03, 0, 260);
  playTone(300, 0.14, 'sawtooth', 0.03, 0.2, 260);
}

export function playLevelClear(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.14, 'triangle', 0.06, 0);
  playTone(659.25, 0.14, 'triangle', 0.06, 0.09);
  playTone(783.99, 0.28, 'triangle', 0.065, 0.18);
  playTone(1046.5, 0.34, 'sine', 0.05, 0.28);
}
