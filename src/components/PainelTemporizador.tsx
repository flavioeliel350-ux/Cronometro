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
  BarraProgresso,
  BotaoArredondado,
  EstadoBadge,
  Separador,
} from './Componentes';
import { formatarTempo } from '../utils';
import { somClick, somIniciar, somPausar, tocarBeep } from '../sons';
import { PainelControlavel } from './PainelCronometro';

interface Preset {
  rotulo: string;
  h: number;
  m: number;
  s: number;
}

const PRESETS: Preset[] = [
  { rotulo: '1 hora', h: 1, m: 0, s: 0 },
  { rotulo: '30 min', h: 0, m: 30, s: 0 },
  { rotulo: '10 min', h: 0, m: 10, s: 0 },
  { rotulo: '5 min', h: 0, m: 5, s: 0 },
  { rotulo: '1 min', h: 0, m: 1, s: 0 },
];

export const PainelTemporizador = forwardRef<PainelControlavel>((_, ref) => {
  const [varH, setVarH] = useState('0');
  const [varM, setVarM] = useState('5');
  const [varS, setVarS] = useState('0');

  const [total, setTotal] = useState(300);
  const [restante, setRestante] = useState(0);
  const [displaySegundos, setDisplaySegundos] = useState(300);
  const [rodando, setRodando] = useState(false);
  const [status, setStatus] = useState<EstadoBadge>('aguardando');
  const [entradasHabilitadas, setEntradasHabilitadas] = useState(true);

  const rodandoRef = useRef(false);
  const restanteRef = useRef(0);
  const totalRef = useRef(300);
  const intervalRef = useRef<number | null>(null);

  const limparTick = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const obterSegundos = useCallback(
    (hStr = varH, mStr = varM, sStr = varS) => {
      const h = parseInt(hStr || '0', 10) || 0;
      const m = parseInt(mStr || '0', 10) || 0;
      const s = parseInt(sStr || '0', 10) || 0;
      return h * 3600 + m * 60 + s;
    },
    [varH, varM, varS],
  );

  const sincronizarDisplay = useCallback(
    (hStr = varH, mStr = varM, sStr = varS) => {
      if (!rodandoRef.current && restanteRef.current === 0) {
        const seg = obterSegundos(hStr, mStr, sStr);
        totalRef.current = seg;
        setTotal(seg);
        setDisplaySegundos(seg);
      }
    },
    [obterSegundos, varH, varM, varS],
  );

  const validarCampo = (valor: string, maxVal: number): boolean => {
    if (valor === '') return true;
    if (!/^\d+$/.test(valor)) return false;
    const num = Number(valor);
    return num >= 0 && num <= maxVal;
  };

  const aoMudarCampo = (
    valor: string,
    maxVal: number,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) => {
    if (validarCampo(valor, maxVal)) {
      setter(valor);
    }
  };

  const aoPerderFoco = (
    valor: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    campo: 'h' | 'm' | 's',
  ) => {
    const parsed = parseInt(valor, 10);
    const normalizado = Number.isNaN(parsed) ? '0' : String(Math.max(0, parsed));
    setter(normalizado);
    const nh = campo === 'h' ? normalizado : varH;
    const nm = campo === 'm' ? normalizado : varM;
    const ns = campo === 's' ? normalizado : varS;
    sincronizarDisplay(nh, nm, ns);
  };

  const aplicarPreset = (h: number, m: number, s: number) => {
    if (rodandoRef.current) return;
    const hs = String(h);
    const ms = String(m);
    const ss = String(s);
    setVarH(hs);
    setVarM(ms);
    setVarS(ss);
    restanteRef.current = 0;
    setRestante(0);
    setEntradasHabilitadas(true);
    setStatus('aguardando');
    const seg = h * 3600 + m * 60 + s;
    totalRef.current = seg;
    setTotal(seg);
    setDisplaySegundos(seg);
  };

  const iniciar = useCallback(() => {
    if (status === 'concluido') return;
    somIniciar();

    if (restanteRef.current === 0) {
      const seg = obterSegundos();
      totalRef.current = seg;
      setTotal(seg);
      if (seg === 0) return;
      restanteRef.current = seg;
      setRestante(seg);
      setDisplaySegundos(seg);
    }

    rodandoRef.current = true;
    setRodando(true);
    setEntradasHabilitadas(false);
    setStatus('rodando');

    limparTick();
    intervalRef.current = window.setInterval(() => {
      if (!rodandoRef.current) return;
      const prox = restanteRef.current - 1;
      restanteRef.current = prox;
      setRestante(prox);
      setDisplaySegundos(prox);

      if (prox <= 0) {
        rodandoRef.current = false;
        setRodando(false);
        setStatus('concluido');
        limparTick();
        tocarBeep();
      }
    }, 1000);
  }, [limparTick, obterSegundos, status]);

  const pausar = useCallback(() => {
    somPausar();
    rodandoRef.current = false;
    setRodando(false);
    limparTick();
    setStatus('pausado');
  }, [limparTick]);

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
    limparTick();
    restanteRef.current = 0;
    setRestante(0);
    setEntradasHabilitadas(true);
    setStatus('aguardando');
    const seg = obterSegundos();
    totalRef.current = seg;
    setTotal(seg);
    setDisplaySegundos(seg);
  }, [limparTick, obterSegundos]);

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
    }),
    [alternar, resetar, pausarSeRodando],
  );

  useEffect(() => {
    return () => limparTick();
  }, [limparTick]);

  const percentual =
    status === 'aguardando'
      ? 1.0
      : total > 0
        ? Math.max(0, restante / total)
        : 0;

  const corDisplay =
    status === 'rodando'
      ? 'text-[var(--verde-texto)]'
      : status === 'concluido'
        ? 'text-[var(--vermelho-texto)]'
        : 'text-[var(--texto)]';

  const textoBotaoIniciar = rodando
    ? '⏸  Pausar'
    : status === 'pausado'
      ? '▶  Continuar'
      : '▶  Iniciar';

  const resetarDesabilitado = status === 'aguardando' && !rodando;
  const iniciarDesabilitado = status === 'concluido';

  return (
    <div className="flex flex-col bg-[var(--fundo)]">
      {/* Entradas */}
      <div className="pt-6 flex flex-col items-center">
        <span className="text-[11px] text-[var(--texto-suave)] mb-2.5">
          Defina o tempo
        </span>

        <div className="flex items-start justify-center">
          <div className="flex flex-col items-center px-1">
            <input
              type="text"
              inputMode="numeric"
              aria-label="horas"
              value={varH}
              disabled={!entradasHabilitadas}
              onChange={(e) => aoMudarCampo(e.target.value, 99, setVarH)}
              onBlur={() => aoPerderFoco(varH, setVarH, 'h')}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  sincronizarDisplay();
                }
              }}
              className="w-16 py-2.5 px-1 font-mono-display text-[26px] text-center bg-[var(--fundo-secundario)] text-[var(--texto)] border-2 border-[var(--borda)] focus:outline-none focus:border-[var(--foco-borda)] disabled:opacity-60"
            />
            <span className="mt-1 text-[10px] text-[var(--texto-dica)]">
              horas
            </span>
          </div>

          <span className="font-mono-display text-[28px] text-[var(--texto-suave)] px-1 pt-2 select-none">
            :
          </span>

          <div className="flex flex-col items-center px-1">
            <input
              type="text"
              inputMode="numeric"
              aria-label="minutos"
              value={varM}
              disabled={!entradasHabilitadas}
              onChange={(e) => aoMudarCampo(e.target.value, 59, setVarM)}
              onBlur={() => aoPerderFoco(varM, setVarM, 'm')}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  sincronizarDisplay();
                }
              }}
              className="w-16 py-2.5 px-1 font-mono-display text-[26px] text-center bg-[var(--fundo-secundario)] text-[var(--texto)] border-2 border-[var(--borda)] focus:outline-none focus:border-[var(--foco-borda)] disabled:opacity-60"
            />
            <span className="mt-1 text-[10px] text-[var(--texto-dica)]">
              min
            </span>
          </div>

          <span className="font-mono-display text-[28px] text-[var(--texto-suave)] px-1 pt-2 select-none">
            :
          </span>

          <div className="flex flex-col items-center px-1">
            <input
              type="text"
              inputMode="numeric"
              aria-label="segundos"
              value={varS}
              disabled={!entradasHabilitadas}
              onChange={(e) => aoMudarCampo(e.target.value, 59, setVarS)}
              onBlur={() => aoPerderFoco(varS, setVarS, 's')}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  sincronizarDisplay();
                }
              }}
              className="w-16 py-2.5 px-1 font-mono-display text-[26px] text-center bg-[var(--fundo-secundario)] text-[var(--texto)] border-2 border-[var(--borda)] focus:outline-none focus:border-[var(--foco-borda)] disabled:opacity-60"
            />
            <span className="mt-1 text-[10px] text-[var(--texto-dica)]">
              seg
            </span>
          </div>
        </div>
      </div>

      {/* Presets */}
      <div className="pt-3 flex flex-wrap items-center justify-center gap-1.5 px-4">
        {PRESETS.map((preset) => (
          <button
            key={preset.rotulo}
            type="button"
            onClick={() => aplicarPreset(preset.h, preset.m, preset.s)}
            className={`px-2.5 py-1 text-[10px] text-[var(--texto-suave)] bg-[var(--fundo-secundario)] border-2 border-[var(--fundo-secundario)] hover:bg-[var(--fundo-terciario)] focus-visible:outline-none focus-visible:border-[var(--foco-borda)] select-none ${
              entradasHabilitadas ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            {preset.rotulo}
          </button>
        ))}
      </div>

      <Separador className="mt-5" />

      {/* Display */}
      <div className="pt-5 flex flex-col items-center">
        <span
          className={`font-mono-display text-[52px] leading-none select-none ${corDisplay}`}
        >
          {formatarTempo(displaySegundos)}
        </span>
        <div className="mt-2">
          <BadgeStatus estado={status} />
        </div>
      </div>

      {/* Barra de progresso */}
      <div className="px-8 pt-3.5">
        <BarraProgresso percentual={percentual} />
      </div>

      {/* Botões */}
      <div className="px-8 pt-4 grid grid-cols-2 gap-2.5">
        <BotaoArredondado
          texto="↺  Resetar"
          onClick={resetar}
          disabled={resetarDesabilitado}
        />
        <BotaoArredondado
          texto={textoBotaoIniciar}
          onClick={alternar}
          estilo="primario"
          disabled={iniciarDesabilitado}
        />
      </div>

      {/* Rodapé */}
      <Separador className="mt-5" />
      <div className="py-2 text-center text-[10px] text-[var(--texto-dica)]">
        Espaço: Iniciar/Pausar  ·  R: Resetar
      </div>
    </div>
  );
});

PainelTemporizador.displayName = 'PainelTemporizador';
