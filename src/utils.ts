export function formatarTempoTimer(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function formatarTempoDisplayCronometro(segundos: number): {
  hms: string;
  cs: string;
} {
  const t = Math.max(0, segundos);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = Math.floor(t % 60);
  const cs = Math.floor((t % 1) * 100);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    hms: `${pad(h)}:${pad(m)}:${pad(s)}`,
    cs: `.${pad(cs)}`,
  };
}

export function formatarTempoVoltas(segundos: number): string {
  const { hms, cs } = formatarTempoDisplayCronometro(segundos);
  return `${hms}${cs}`;
}
