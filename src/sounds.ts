let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  durationMs: number,
  volume = 0.25,
  delaySec = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const dur = durationMs / 1000;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.linearRampToValueAtTime(freqEnd, now + dur);
  }

  const attack = Math.max(0.004, dur * 0.08);
  const releaseStart = Math.max(now + attack, now + dur * 0.65);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + attack);
  gain.gain.setValueAtTime(volume, releaseStart);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + dur + 0.01);
}

export function somClick(): void {
  playTone(820, 780, 65, 0.22);
}

export function somIniciar(): void {
  playTone(580, 920, 95, 0.26);
}

export function somPausar(): void {
  playTone(880, 560, 95, 0.24);
}

export function somContinuar(): void {
  playTone(620, 880, 85, 0.24);
}

export function somVolta(): void {
  playTone(700, 700, 55, 0.22, 0);
  playTone(1000, 1000, 60, 0.22, 0.055);
}

export function somTema(): void {
  playTone(900, 750, 70, 0.18);
}

export function tocarBeep(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const dur = 0.55;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, now);

  gain.gain.setValueAtTime(0.28, now);
  gain.gain.linearRampToValueAtTime(0.0001, now + dur);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + dur + 0.01);
}
