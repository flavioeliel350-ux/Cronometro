import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { ThemeColors } from '../config';
import { somClick, somIniciar, somPausar, somVolta } from '../sounds';
import { formatarTempoDisplayCronometro, formatarTempoVoltas } from '../utils';
import { BadgeStatus, StatusEstado } from './BadgeStatus';

export interface PainelControlHandle {
  alternar: () => void;
  resetar: () => void;
  registrarVolta?: () => void;
  pausarSeRodando: () => void;
}

interface Volta {
  numero: number;
  volta: number;
  total: number;
}

interface CronometroPanelProps {
  cores: ThemeColors;
  ativo: boolean;
}

export const CronometroPanel = forwardRef<PainelControlHandle, CronometroPanelProps>(
  function CronometroPanel({ cores, ativo }, ref) {
    const [tempoDecorrido, setTempoDecorrido] = useState(0);
    const [rodando, setRodando] = useState(false);
    const [jaIniciou, setJaIniciou] = useState(false);
    const [voltas, setVoltas] = useState<Volta[]>([]);

    const rodandoRef = useRef(false);
    const tempoDecorridoRef = useRef(0);
    const ultimoTickRef = useRef(0);
    const inicioVoltaRef = useRef(0);
    const tickIdRef = useRef<number | null>(null);

    const pararLoop = useCallback(() => {
      if (tickIdRef.current !== null) {
        window.clearInterval(tickIdRef.current);
        tickIdRef.current = null;
      }
    }, []);

    useEffect(() => {
      return () => pararLoop();
    }, [pararLoop]);

    const iniciar = useCallback(() => {
      somIniciar();
      rodandoRef.current = true;
      setRodando(true);
      setJaIniciou(true);
      ultimoTickRef.current = performance.now() / 1000 - tempoDecorridoRef.current;

      pararLoop();
      tickIdRef.current = window.setInterval(() => {
        if (!rodandoRef.current) return;
        const agora = performance.now() / 1000 - ultimoTickRef.current;
        tempoDecorridoRef.current = agora;
        setTempoDecorrido(agora);
      }, 30);
    }, [pararLoop]);

    const pausar = useCallback(() => {
      somPausar();
      rodandoRef.current = false;
      setRodando(false);
      pararLoop();
      const agora = performance.now() / 1000 - ultimoTickRef.current;
      tempoDecorridoRef.current = agora;
      setTempoDecorrido(agora);
    }, [pararLoop]);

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
      setJaIniciou(false);
      pararLoop();
      tempoDecorridoRef.current = 0;
      inicioVoltaRef.current = 0;
      setTempoDecorrido(0);
      setVoltas([]);
    }, [pararLoop]);

    const registrarVolta = useCallback(() => {
      if (!jaIniciou && !rodandoRef.current) return;
      somVolta();
      const atual = rodandoRef.current
        ? performance.now() / 1000 - ultimoTickRef.current
        : tempoDecorridoRef.current;
      tempoDecorridoRef.current = atual;
      setTempoDecorrido(atual);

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
    }, [jaIniciou]);

    useImperativeHandle(
      ref,
      () => ({
        alternar,
        resetar,
        registrarVolta,
        pausarSeRodando: () => {
          if (rodandoRef.current) {
            pausar();
          }
        },
      }),
      [alternar, pausar, registrarVolta, resetar],
    );

    const estado: StatusEstado = rodando
      ? 'rodando'
      : jaIniciou
        ? 'pausado'
        : 'parado';

    const textoBotaoIniciar = rodando
      ? '⏸  Pausar'
      : jaIniciou
        ? '▶  Continuar'
        : '▶  Iniciar';

    const { hms, cs } = formatarTempoDisplayCronometro(tempoDecorrido);
    const nVoltas = voltas.length;
    const temposVolta = voltas.map((v) => v.volta);
    const maisRapida = nVoltas > 1 ? Math.min(...temposVolta) : null;
    const maisLenta = nVoltas > 1 ? Math.max(...temposVolta) : null;

    return (
      <div
        className="panel"
        style={{ display: ativo ? 'flex' : 'none' }}
        aria-hidden={!ativo}
      >
        <div className="cronometro-display-wrap">
          <div className="cronometro-display-row">
            <span
              className="display-hms"
              style={{ color: rodando ? cores.verde_texto : cores.texto }}
            >
              {hms}
            </span>
            <span
              className="display-cs"
              style={{ color: rodando ? cores.verde_ponto : cores.texto_suave }}
            >
              {cs}
            </span>
          </div>
          <BadgeStatus estado={estado} cores={cores} />
        </div>

        <div className="btn-grid-3">
          <button
            type="button"
            className="app-btn app-btn-secondary"
            disabled={!jaIniciou}
            onClick={resetar}
          >
            ↺  Resetar
          </button>

          <button
            type="button"
            className="app-btn app-btn-primary"
            onClick={alternar}
          >
            {textoBotaoIniciar}
          </button>

          <button
            type="button"
            className="app-btn app-btn-secondary"
            disabled={!jaIniciou}
            onClick={registrarVolta}
          >
            ⚑  Volta
          </button>
        </div>

        <div className="separator" style={{ marginTop: 20 }} />

        <div className="voltas-header">
          <span className="hint-label">VOLTAS</span>
          <span className="hint-label">
            {nVoltas > 0 ? `${nVoltas} volta${nVoltas > 1 ? 's' : ''}` : ''}
          </span>
        </div>

        <div className="voltas-list">
          {voltas.length === 0 ? (
            <div className="voltas-empty">Nenhuma volta registrada</div>
          ) : (
            voltas.map((volta) => {
              const ehRapida = maisRapida !== null && volta.volta === maisRapida;
              const ehLenta = maisLenta !== null && volta.volta === maisLenta;
              const corTempo = ehRapida
                ? cores.verde_texto
                : ehLenta
                  ? cores.vermelho_texto
                  : cores.texto;

              return (
                <div key={volta.numero} className="volta-row">
                  <div className="volta-left">
                    <span className="volta-num">Volta {volta.numero}</span>
                    {ehRapida && (
                      <span
                        className="volta-tag"
                        style={{
                          color: cores.verde_texto,
                          backgroundColor: cores.verde_fundo,
                        }}
                      >
                        ↑ rápida
                      </span>
                    )}
                    {!ehRapida && ehLenta && (
                      <span
                        className="volta-tag"
                        style={{
                          color: cores.vermelho_texto,
                          backgroundColor: cores.vermelho_fundo,
                        }}
                      >
                        ↓ lenta
                      </span>
                    )}
                  </div>
                  <span className="volta-time" style={{ color: corTempo }}>
                    {formatarTempoVoltas(volta.volta)}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="panel-footer">
          <div className="separator" />
          <div className="footer-hint">
            Espaço: Iniciar/Pausar  ·  R: Resetar  ·  L: Volta
          </div>
        </div>
      </div>
    );
  },
);
