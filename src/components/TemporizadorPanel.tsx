import {
  ChangeEvent,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { ThemeColors } from '../config';
import { somClick, somIniciar, somPausar, tocarBeep } from '../sounds';
import { formatarTempoTimer } from '../utils';
import { BadgeStatus, StatusEstado } from './BadgeStatus';
import { PainelControlHandle } from './CronometroPanel';

const PRESETS: Array<[string, number, number, number]> = [
  ['1 hora', 1, 0, 0],
  ['30 min', 0, 30, 0],
  ['10 min', 0, 10, 0],
  ['5 min', 0, 5, 0],
  ['1 min', 0, 1, 0],
];

interface TemporizadorPanelProps {
  cores: ThemeColors;
  ativo: boolean;
}

export const TemporizadorPanel = forwardRef<PainelControlHandle, TemporizadorPanelProps>(
  function TemporizadorPanel({ cores, ativo }, ref) {
    const [varH, setVarH] = useState('0');
    const [varM, setVarM] = useState('5');
    const [varS, setVarS] = useState('0');

    const [restante, setRestante] = useState(300);
    const [total, setTotal] = useState(300);
    const [rodando, setRodando] = useState(false);
    const [estado, setEstado] = useState<StatusEstado>('aguardando');
    const [entradasBloqueadas, setEntradasBloqueadas] = useState(false);

    const rodandoRef = useRef(false);
    const restanteRef = useRef(0);
    const totalRef = useRef(300);
    const tickIdRef = useRef<number | null>(null);

    const pararTick = useCallback(() => {
      if (tickIdRef.current !== null) {
        window.clearInterval(tickIdRef.current);
        tickIdRef.current = null;
      }
    }, []);

    useEffect(() => {
      return () => pararTick();
    }, [pararTick]);

    const obterSegundos = useCallback((hStr: string, mStr: string, sStr: string) => {
      const h = parseInt(hStr || '0', 10) || 0;
      const m = parseInt(mStr || '0', 10) || 0;
      const s = parseInt(sStr || '0', 10) || 0;
      return h * 3600 + m * 60 + s;
    }, []);

    const sincronizarDisplay = useCallback(
      (hStr: string, mStr: string, sStr: string) => {
        if (!rodandoRef.current && restanteRef.current === 0) {
          const segs = obterSegundos(hStr, mStr, sStr);
          totalRef.current = segs;
          setTotal(segs);
          setRestante(segs);
        }
      },
      [obterSegundos],
    );

    const validarCampo = (valor: string, maxVal: number): boolean => {
      if (valor === '') return true;
      if (!/^\d+$/.test(valor)) return false;
      const num = Number(valor);
      return num >= 0 && num <= maxVal;
    };

    const handleChange =
      (
        setter: (v: string) => void,
        maxVal: number,
        nextVals: (v: string) => [string, string, string],
      ) =>
      (e: ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        if (!validarCampo(val, maxVal)) return;
        setter(val);
        const [h, m, s] = nextVals(val);
        sincronizarDisplay(h, m, s);
      };

    const handleBlur =
      (
        val: string,
        setter: (v: string) => void,
        nextVals: (v: string) => [string, string, string],
      ) =>
      () => {
        const parsed = parseInt(val, 10);
        const normalized = Number.isNaN(parsed) ? '0' : String(Math.max(0, parsed));
        setter(normalized);
        const [h, m, s] = nextVals(normalized);
        sincronizarDisplay(h, m, s);
      };

    const aplicarPreset = (h: number, m: number, s: number) => {
      if (rodandoRef.current || entradasBloqueadas) return;
      const hs = String(h);
      const ms = String(m);
      const ss = String(s);
      setVarH(hs);
      setVarM(ms);
      setVarS(ss);
      restanteRef.current = 0;
      sincronizarDisplay(hs, ms, ss);
    };

    const iniciar = useCallback(() => {
      if (estado === 'concluido') return;
      somIniciar();
      if (restanteRef.current === 0) {
        const segs = obterSegundos(varH, varM, varS);
        if (segs === 0) return;
        totalRef.current = segs;
        restanteRef.current = segs;
        setTotal(segs);
        setRestante(segs);
      }

      rodandoRef.current = true;
      setRodando(true);
      setEntradasBloqueadas(true);
      setEstado('rodando');

      pararTick();
      tickIdRef.current = window.setInterval(() => {
        if (!rodandoRef.current) return;
        const novo = restanteRef.current - 1;
        restanteRef.current = novo;
        setRestante(novo);

        if (novo <= 0) {
          rodandoRef.current = false;
          setRodando(false);
          setEstado('concluido');
          pararTick();
          tocarBeep();
        }
      }, 1000);
    }, [estado, obterSegundos, pararTick, varH, varM, varS]);

    const pausar = useCallback(() => {
      somPausar();
      rodandoRef.current = false;
      setRodando(false);
      pararTick();
      setEstado('pausado');
    }, [pararTick]);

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
      pararTick();
      restanteRef.current = 0;
      setEntradasBloqueadas(false);
      const segs = obterSegundos(varH, varM, varS);
      totalRef.current = segs;
      setTotal(segs);
      setRestante(segs);
      setEstado('aguardando');
    }, [obterSegundos, pararTick, varH, varM, varS]);

    useImperativeHandle(
      ref,
      () => ({
        alternar,
        resetar,
        pausarSeRodando: () => {
          if (rodandoRef.current) {
            pausar();
          }
        },
      }),
      [alternar, pausar, resetar],
    );

    const percentual =
      estado === 'aguardando'
        ? 1
        : total > 0
          ? Math.max(0, Math.min(1, restante / total))
          : 0;

    const corBarra = percentual < 0.2 ? cores.vermelho_ponto : cores.verde_ponto;

    const corDisplay =
      estado === 'rodando'
        ? cores.verde_texto
        : estado === 'concluido'
          ? cores.vermelho_texto
          : cores.texto;

    const textoBotaoIniciar = rodando
      ? '⏸  Pausar'
      : estado === 'pausado'
        ? '▶  Continuar'
        : '▶  Iniciar';

    return (
      <div
        className="panel"
        style={{ display: ativo ? 'flex' : 'none' }}
        aria-hidden={!ativo}
      >
        <div className="timer-inputs-section">
          <div className="timer-inputs-label">Defina o tempo</div>
          <div className="timer-inputs-row">
            <div className="timer-field">
              <input
                type="text"
                inputMode="numeric"
                aria-label="Horas"
                className="timer-input"
                value={varH}
                disabled={entradasBloqueadas}
                onChange={handleChange(setVarH, 99, (v) => [v, varM, varS])}
                onBlur={handleBlur(varH, setVarH, (v) => [v, varM, varS])}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') sincronizarDisplay(varH, varM, varS);
                }}
              />
              <span className="timer-unit">horas</span>
            </div>

            <span className="timer-colon">:</span>

            <div className="timer-field">
              <input
                type="text"
                inputMode="numeric"
                aria-label="Minutos"
                className="timer-input"
                value={varM}
                disabled={entradasBloqueadas}
                onChange={handleChange(setVarM, 59, (v) => [varH, v, varS])}
                onBlur={handleBlur(varM, setVarM, (v) => [varH, v, varS])}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') sincronizarDisplay(varH, varM, varS);
                }}
              />
              <span className="timer-unit">min</span>
            </div>

            <span className="timer-colon">:</span>

            <div className="timer-field">
              <input
                type="text"
                inputMode="numeric"
                aria-label="Segundos"
                className="timer-input"
                value={varS}
                disabled={entradasBloqueadas}
                onChange={handleChange(setVarS, 59, (v) => [varH, varM, v])}
                onBlur={handleBlur(varS, setVarS, (v) => [varH, varM, v])}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') sincronizarDisplay(varH, varM, varS);
                }}
              />
              <span className="timer-unit">seg</span>
            </div>
          </div>
        </div>

        <div className="presets-row">
          {PRESETS.map(([rotulo, h, m, s]) => (
            <button
              key={rotulo}
              type="button"
              className="preset-btn"
              style={{ cursor: entradasBloqueadas ? 'default' : 'pointer' }}
              onClick={() => aplicarPreset(h, m, s)}
            >
              {rotulo}
            </button>
          ))}
        </div>

        <div className="separator" style={{ marginTop: 20 }} />

        <div className="timer-display-wrap">
          <div className="display-hms" style={{ color: corDisplay }}>
            {formatarTempoTimer(restante)}
          </div>
          <BadgeStatus estado={estado} cores={cores} />
        </div>

        <div className="progress-wrap">
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${percentual * 100}%`,
                backgroundColor: corBarra,
              }}
            />
          </div>
        </div>

        <div className="btn-grid-2">
          <button
            type="button"
            className="app-btn app-btn-secondary"
            disabled={!entradasBloqueadas}
            onClick={resetar}
          >
            ↺  Resetar
          </button>

          <button
            type="button"
            className="app-btn app-btn-primary"
            disabled={estado === 'concluido'}
            onClick={alternar}
          >
            {textoBotaoIniciar}
          </button>
        </div>

        <div className="panel-footer" style={{ marginTop: 'auto' }}>
          <div className="separator" style={{ marginTop: 20 }} />
          <div className="footer-hint">Espaço: Iniciar/Pausar  ·  R: Resetar</div>
        </div>
      </div>
    );
  },
);
