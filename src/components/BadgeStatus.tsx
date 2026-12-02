import { useEffect, useState } from 'react';
import { ThemeColors } from '../config';

export type StatusEstado = 'parado' | 'rodando' | 'pausado' | 'concluido' | 'aguardando';

interface EstadoConfig {
  fundoKey: keyof ThemeColors;
  fgKey: keyof ThemeColors;
  pontoKey: keyof ThemeColors;
  rotulo: string;
}

const ESTADOS: Record<StatusEstado, EstadoConfig> = {
  parado: {
    fundoKey: 'fundo_secundario',
    fgKey: 'texto_suave',
    pontoKey: 'texto_suave',
    rotulo: 'Parado',
  },
  rodando: {
    fundoKey: 'verde_fundo',
    fgKey: 'verde_texto',
    pontoKey: 'verde_ponto',
    rotulo: 'Rodando',
  },
  pausado: {
    fundoKey: 'amarelo_fundo',
    fgKey: 'amarelo_texto',
    pontoKey: 'amarelo_ponto',
    rotulo: 'Pausado',
  },
  concluido: {
    fundoKey: 'vermelho_fundo',
    fgKey: 'vermelho_texto',
    pontoKey: 'vermelho_ponto',
    rotulo: 'Concluído!',
  },
  aguardando: {
    fundoKey: 'fundo_secundario',
    fgKey: 'texto_suave',
    pontoKey: 'texto_suave',
    rotulo: 'Aguardando',
  },
};

interface BadgeStatusProps {
  estado: StatusEstado;
  cores: ThemeColors;
}

export function BadgeStatus({ estado, cores }: BadgeStatusProps) {
  const [pontoVisivel, setPontoVisivel] = useState(true);

  useEffect(() => {
    if (estado !== 'rodando') {
      setPontoVisivel(true);
      return;
    }

    setPontoVisivel(false);
    const id = window.setInterval(() => {
      setPontoVisivel((prev) => !prev);
    }, 600);

    return () => window.clearInterval(id);
  }, [estado]);

  const cfg = ESTADOS[estado] ?? ESTADOS.parado;
  const fundo = cores[cfg.fundoKey];
  const fg = cores[cfg.fgKey];
  const ponto = cores[cfg.pontoKey];

  return (
    <div
      className="status-badge"
      style={{
        backgroundColor: fundo,
        borderColor: cores.borda,
        color: fg,
      }}
    >
      <span
        className="status-dot"
        style={{
          backgroundColor: pontoVisivel ? ponto : fundo,
        }}
      />
      <span className="status-text">{cfg.rotulo}</span>
    </div>
  );
}
