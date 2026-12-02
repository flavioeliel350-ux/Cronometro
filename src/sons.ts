let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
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

function gerarTone(
  freqInicio: number,
  freqFim: number,
  duracaoMs: number,
  volume = 0.28,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dur = duracaoMs / 1000;
    const attack = dur * 0.08;
    const release = dur * 0.35;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqInicio, now);
    osc.frequency.linearRampToValueAtTime(freqFim, now + dur);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.setValueAtTime(volume, Math.max(now + attack, now + dur - release));
    gain.gain.linearRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + dur + 0.01);
  } catch {
    // Ignore audio errors
  }
}

function gerarDoisTons(
  f1: number,
  dur1Ms: number,
  f2: number,
  dur2Ms: number,
  volume = 0.25,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const d1 = dur1Ms / 1000;
    const d2 = dur2Ms / 1000;

    // First tone
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(f1, now);
    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.linearRampToValueAtTime(volume, now + d1 * 0.1);
    gain1.gain.setValueAtTime(volume, now + d1 * 0.7);
    gain1.gain.linearRampToValueAtTime(0.0001, now + d1);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + d1 + 0.005);

    // Second tone
    const start2 = now + d1;
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(f2, start2);
    gain2.gain.setValueAtTime(0.0001, start2);
    gain2.gain.linearRampToValueAtTime(volume, start2 + d2 * 0.05);
    gain2.gain.setValueAtTime(volume, start2 + d2 * 0.55);
    gain2.gain.linearRampToValueAtTime(0.0001, start2 + d2);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(start2);
    osc2.stop(start2 + d2 + 0.01);
  } catch {
    // Ignore audio errors
  }
}

export function somClick(): void {
  gerarTone(820, 780, 65, 0.22);
}

export function somIniciar(): void {
  gerarTone(580, 920, 95, 0.26);
}

export function somPausar(): void {
  gerarTone(880, 560, 95, 0.24);
}

export function somContinuar(): void {
  gerarTone(620, 880, 85, 0.24);
}

export function somVolta(): void {
  gerarDoisTons(700, 55, 1000, 60, 0.22);
}

export function somTema(): void {
  gerarTone(900, 750, 70, 0.18);
}

export function tocarBeep(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dur = 0.55;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + dur + 0.01);
  } catch {
    // Ignore audio errors
  }
}
