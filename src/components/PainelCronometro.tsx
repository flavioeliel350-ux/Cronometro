import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  BadgeStatus,
  BotaoArredondado,
  EstadoBadge,
  Separador,
} from './Componentes';
import { formatarTempoVoltas } from '../utils';
import { somClick, somIniciar, somPausar, somVolta } from '../sons';

export interface PainelControlavel {
  alternar: () => void;
  resetar: () => void;
  pausarSeRodando: () => void;
  registrarVolta?: () => void;
}

interface Volta {
  numero: number;
  volta: number;
  total: number;
}

export const PainelCronometro = forwardRef<PainelControlavel>((_, ref) => {
  const [tempoDecorrido, setTempoDecorrido] = useState(0);
  const [rodando, setRodando] = useState(false);
  const [status, setStatus] = useState<EstadoBadge>('parado');
  const [voltas, setVoltas] = useState<Volta[]>([]);
  const [jaIniciado, setJaIniciado] = useState(false);

  const rodandoRef = useRef(false);
  const tempoDecorridoRef = useRef(0);
  const inicioVoltaRef = useRef(0);
  const ultimoTickRef = useRef(0);
  const intervalRef = useRef<number | null>(null);

  const limparTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const iniciar = useCallback(() => {
    somIniciar();
    rodandoRef.current = true;
    setRodando(true);
    setJaIniciado(true);
    setStatus('rodando');
    ultimoTickRef.current =
      performance.now() / 1000 - tempoDecorridoRef.current;

    limparTimer();
    intervalRef.current = window.setInterval(() => {
      if (!rodandoRef.current) return;
      const decorrido = performance.now() / 1000 - ultimoTickRef.current;
      tempoDecorridoRef.current = decorrido;
      setTempoDecorrido(decorrido);
    }, 30);
  }, [limparTimer]);

  const pausar = useCallback(() => {
    somPausar();
    rodandoRef.current = false;
    setRodando(false);
    limparTimer();
    const decorrido = performance.now() / 1000 - ultimoTickRef.current;
    tempoDecorridoRef.current = decorrido;
    setTempoDecorrido(decorrido);
    setStatus('pausado');
  }, [limparTimer]);

  const alternar = useCallback(() => {
    if (rodandoRef.current) {
      pausar();
    } else {
      iniciar();
    }
  }, [iniciar, pausar]);

  const resetar = useCallback(() => {
    somClick();
    rodandoRef.current = false;
    setRodando(false);
    setJaIniciado(false);
    limparTimer();
    tempoDecorridoRef.current = 0;
    inicioVoltaRef.current = 0;
    setTempoDecorrido(0);
    setVoltas([]);
    setStatus('parado');
  }, [limparTimer]);

  const registrarVolta = useCallback(() => {
    if (!jaIniciado && !rodandoRef.current) return;
    somVolta();
    const atual = rodandoRef.current
      ? performance.now() / 1000 - ultimoTickRef.current
      : tempoDecorridoRef.current;
    const duracao = atual - inicioVoltaRef.current;
    inicioVoltaRef.current = atual;

    setVoltas((prev) => [
      {
        numero: prev.length + 1,
        volta: duracao,
        total: atual,
      },
      ...prev,
    ]);
  }, [jaIniciado]);

  const pausarSeRodando = useCallback(() => {
    if (rodandoRef.current) {
      pausar();
    }
  }, [pausar]);

  useImperativeHandle(
    ref,
    () => ({
      alternar,
      resetar,
      pausarSeRodando,
      registrarVolta,
    }),
    [alternar, resetar, pausarSeRodando, registrarVolta],
  );

  useEffect(() => {
    return () => limparTimer();
  }, [limparTimer]);

  const h = Math.floor(tempoDecorrido / 3600);
  const m = Math.floor((tempoDecorrido % 3600) / 60);
  const s = Math.floor(tempoDecorrido % 60);
  const cs = Math.floor((tempoDecorrido % 1) * 100);
  const textoTempo = `${String(h).padStart(2, '0')}:${String(m).padStart(
    2,
    '0',
  )}:${String(s).padStart(2, '0')}`;
  const textoMs = `.${String(cs).padStart(2, '0')}`;

  const textoBotaoIniciar = rodando
    ? '⏸  Pausar'
    : status === 'pausado'
      ? '▶  Continuar'
      : '▶  Iniciar';

  const tempos = voltas.map((v) => v.volta);
  const maisRapida = voltas.length > 1 ? Math.min(...tempos) : null;
  const maisLenta = voltas.length > 1 ? Math.max(...tempos) : null;

  return (
    <div className="flex flex-col bg-[var(--fundo)]">
      {/* Display */}
      <div className="px-8 pt-7 flex flex-col items-center">
        <div className="flex items-baseline justify-center select-none">
          <span
            className={`font-mono-display text-[52px] leading-none ${
              rodando ? 'text-[var(--verde-texto)]' : 'text-[var(--texto)]'
            }`}
          >
            {textoTempo}
          </span>
          <span
            className={`font-mono-display text-[28px] leading-none mb-1.5 ${
              rodando
                ? 'text-[var(--verde-ponto)]'
                : 'text-[var(--texto-suave)]'
            }`}
          >
            {textoMs}
          </span>
        </div>

        <div className="mt-2.5">
          <BadgeStatus estado={status} />
        </div>
      </div>

      {/* Botões */}
      <div className="px-8 pt-[18px] grid grid-cols-3 gap-2.5">
        <BotaoArredondado
          texto="↺  Resetar"
          onClick={resetar}
          disabled={!jaIniciado}
        />
        <BotaoArredondado
          texto={textoBotaoIniciar}
          onClick={alternar}
          estilo="primario"
        />
        <BotaoArredondado
          texto="⚑  Volta"
          onClick={registrarVolta}
          disabled={!jaIniciado}
        />
      </div>

      {/* Lista de voltas */}
      <Separador className="mt-5" />

      <div className="px-8 pt-3 pb-1 flex items-center justify-between">
        <span className="text-[10px] tracking-wide text-[var(--texto-dica)]">
          VOLTAS
        </span>
        <span className="text-[10px] text-[var(--texto-dica)]">
          {voltas.length > 0
            ? `${voltas.length} volta${voltas.length > 1 ? 's' : ''}`
            : ''}
        </span>
      </div>

      <div className="px-8 h-[170px] overflow-y-auto">
        {voltas.length === 0 ? (
          <div className="py-5 text-center text-[11px] text-[var(--texto-dica)]">
            Nenhuma volta registrada
          </div>
        ) : (
          voltas.map((volta) => {
            const ehRapida =
              maisRapida !== null && volta.volta === maisRapida;
            const ehLenta =
              maisLenta !== null && !ehRapida && volta.volta === maisLenta;

            const corTempo = ehRapida
              ? 'text-[var(--verde-texto)]'
              : ehLenta
                ? 'text-[var(--vermelho-texto)]'
                : 'text-[var(--texto)]';

            return (
              <div
                key={volta.numero}
                className="flex items-center justify-between py-2 border-b border-[var(--borda)] last:border-b-0"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-[var(--texto-suave)]">
                    Volta {volta.numero}
                  </span>
                  {ehRapida && (
                    <span className="text-[10px] px-1.5 py-0.5 text-[var(--verde-texto)] bg-[var(--verde-fundo)]">
                      ↑ rápida
                    </span>
                  )}
                  {ehLenta && (
                    <span className="text-[10px] px-1.5 py-0.5 text-[var(--vermelho-texto)] bg-[var(--vermelho-fundo)]">
                      ↓ lenta
                    </span>
                  )}
                </div>

                <span className={`font-mono-display text-[13px] px-1 ${corTempo}`}>
                  {formatarTempoVoltas(volta.volta)}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Rodapé */}
      <Separador className="mt-2" />
      <div className="py-2 text-center text-[10px] text-[var(--texto-dica)]">
        Espaço: Iniciar/Pausar  ·  R: Resetar  ·  L: Volta
      </div>
    </div>
  );
});

PainelCronometro.displayName = 'PainelCronometro';
