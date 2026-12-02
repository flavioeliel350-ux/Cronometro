import { CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import {
  carregarTemaInicial,
  salvarTema,
  TEMAS,
  ThemeName,
} from './config';
import { somTema } from './sounds';
import {
  CronometroPanel,
  PainelControlHandle,
} from './components/CronometroPanel';
import { TemporizadorPanel } from './components/TemporizadorPanel';

type Aba = 'cronometro' | 'temporizador';

export function App() {
  const [temaNome, setTemaNome] = useState<ThemeName>(() => carregarTemaInicial());
  const [abaAtiva, setAbaAtiva] = useState<Aba>('cronometro');

  const cronometroRef = useRef<PainelControlHandle>(null);
  const temporizadorRef = useRef<PainelControlHandle>(null);

  const cores = TEMAS[temaNome];

  const alternarTema = useCallback(() => {
    somTema();
    setTemaNome((prev) => {
      const next: ThemeName = prev === 'claro' ? 'escuro' : 'claro';
      salvarTema(next);
      return next;
    });
  }, []);

  const painelAtual = useCallback((): PainelControlHandle | null => {
    return abaAtiva === 'cronometro'
      ? cronometroRef.current
      : temporizadorRef.current;
  }, [abaAtiva]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if (e.ctrlKey && (e.key === 't' || e.key === 'T')) {
        e.preventDefault();
        alternarTema();
        return;
      }

      if (e.ctrlKey && e.key === 'Tab') {
        e.preventDefault();
        setAbaAtiva((prev) =>
          prev === 'cronometro' ? 'temporizador' : 'cronometro',
        );
        return;
      }

      if (e.key === 'Escape') {
        painelAtual()?.pausarSeRodando();
        return;
      }

      if (isInput) return;

      if (e.code === 'Space') {
        if (target?.tagName === 'BUTTON') return;
        e.preventDefault();
        painelAtual()?.alternar();
      } else if (e.key === 'r' || e.key === 'R') {
        painelAtual()?.resetar();
      } else if (e.key === 'l' || e.key === 'L') {
        if (abaAtiva === 'cronometro') {
          cronometroRef.current?.registrarVolta?.();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [abaAtiva, alternarTema, painelAtual]);

  const themeVars = {
    '--bg': cores.fundo,
    '--bg-sec': cores.fundo_secundario,
    '--bg-ter': cores.fundo_terciario,
    '--border': cores.borda,
    '--text': cores.texto,
    '--text-soft': cores.texto_suave,
    '--text-hint': cores.texto_dica,
    '--tab-active': cores.aba_ativa,
    '--tab-inactive': cores.aba_inativa,
    '--btn-bg': cores.botao_fundo,
    '--btn-fg': cores.botao_texto,
    '--btn-hover': cores.botao_hover,
    '--btn-sec-hover': cores.btn_secundario_hover,
    '--focus-border': cores.foco_borda,
  } as CSSProperties;

  return (
    <div className="viewport" style={themeVars}>
      <div className="app-window">
        <header className="title-bar">
          <div className="traffic-lights" aria-hidden="true">
            <span className="dot" style={{ backgroundColor: '#FF5F57' }} />
            <span className="dot" style={{ backgroundColor: '#FEBC2E' }} />
            <span className="dot" style={{ backgroundColor: '#28C840' }} />
          </div>

          <h1 className="window-title">Cronômetro e Temporizador</h1>

          <button
            type="button"
            className="theme-btn"
            onClick={alternarTema}
            title={temaNome === 'claro' ? 'Modo escuro' : 'Modo claro'}
            aria-label={temaNome === 'claro' ? 'Modo escuro' : 'Modo claro'}
          >
            {temaNome === 'claro' ? '☾' : '☀'}
          </button>
        </header>

        <div className="separator" />

        <nav className="tab-bar" role="tablist" aria-label="Modos">
          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === 'cronometro'}
            className={`tab-btn ${abaAtiva === 'cronometro' ? 'is-active' : ''}`}
            onClick={() => setAbaAtiva('cronometro')}
          >
            Cronômetro
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === 'temporizador'}
            className={`tab-btn ${abaAtiva === 'temporizador' ? 'is-active' : ''}`}
            onClick={() => setAbaAtiva('temporizador')}
          >
            Temporizador
          </button>
        </nav>

        <div className="separator" />

        <main className="panels-container">
          <CronometroPanel
            ref={cronometroRef}
            cores={cores}
            ativo={abaAtiva === 'cronometro'}
          />
          <TemporizadorPanel
            ref={temporizadorRef}
            cores={cores}
            ativo={abaAtiva === 'temporizador'}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
