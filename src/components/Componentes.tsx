import React from 'react';
import { TemaNome } from '../config';

export type EstiloBotao = 'primario' | 'secundario' | 'perigo';

interface BotaoArredondadoProps {
  texto: string;
  onClick: () => void;
  estilo?: EstiloBotao;
  disabled?: boolean;
  className?: string;
}

export const BotaoArredondado: React.FC<BotaoArredondadoProps> = ({
  texto,
  onClick,
  estilo = 'secundario',
  disabled = false,
  className = '',
}) => {
  let styleClasses =
    'bg-[var(--fundo-secundario)] text-[var(--texto)] border-[var(--borda)] hover:bg-[var(--btn-secundario-hover)]';

  if (disabled) {
    styleClasses =
      'bg-[#E0E0E0] text-[#AAAAAA] border-[#CCCCCC] cursor-default';
  } else if (estilo === 'primario') {
    styleClasses =
      'bg-[var(--botao-fundo)] text-[var(--botao-texto)] border-[var(--botao-fundo)] hover:bg-[var(--botao-hover)] hover:border-[var(--botao-hover)] cursor-pointer';
  } else if (estilo === 'perigo') {
    styleClasses =
      'bg-[var(--vermelho-fundo)] text-[var(--vermelho-texto)] border-[var(--vermelho-texto)] hover:bg-[var(--btn-secundario-hover)] cursor-pointer';
  } else {
    styleClasses =
      'bg-[var(--fundo-secundario)] text-[var(--texto)] border-[var(--borda)] hover:bg-[var(--btn-secundario-hover)] cursor-pointer';
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`h-[42px] px-3 py-2 border text-[13px] font-bold tracking-normal flex items-center justify-center whitespace-nowrap select-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--foco-borda)] ${styleClasses} ${className}`}
    >
      {texto}
    </button>
  );
};

export type EstadoBadge =
  | 'parado'
  | 'rodando'
  | 'pausado'
  | 'concluido'
  | 'aguardando';

const ESTADOS_BADGE: Record<
  EstadoBadge,
  { bg: string; text: string; dot: string; label: string }
> = {
  parado: {
    bg: 'bg-[var(--fundo-secundario)]',
    text: 'text-[var(--texto-suave)]',
    dot: 'bg-[var(--texto-suave)]',
    label: 'Parado',
  },
  rodando: {
    bg: 'bg-[var(--verde-fundo)]',
    text: 'text-[var(--verde-texto)]',
    dot: 'bg-[var(--verde-ponto)]',
    label: 'Rodando',
  },
  pausado: {
    bg: 'bg-[var(--amarelo-fundo)]',
    text: 'text-[var(--amarelo-texto)]',
    dot: 'bg-[var(--amarelo-ponto)]',
    label: 'Pausado',
  },
  concluido: {
    bg: 'bg-[var(--vermelho-fundo)]',
    text: 'text-[var(--vermelho-texto)]',
    dot: 'bg-[var(--vermelho-ponto)]',
    label: 'Concluído!',
  },
  aguardando: {
    bg: 'bg-[var(--fundo-secundario)]',
    text: 'text-[var(--texto-suave)]',
    dot: 'bg-[var(--texto-suave)]',
    label: 'Aguardando',
  },
};

export const BadgeStatus: React.FC<{ estado: EstadoBadge }> = ({ estado }) => {
  const cfg = ESTADOS_BADGE[estado] ?? ESTADOS_BADGE.parado;

  return (
    <div
      className={`inline-flex items-center border border-[var(--borda)] px-2.5 py-1 ${cfg.bg}`}
    >
      <span
        className={`w-2 h-2 rounded-full mr-1.5 ${cfg.dot} ${
          estado === 'rodando' ? 'animate-pulse-dot' : ''
        }`}
      />
      <span className={`text-[11px] font-bold leading-none ${cfg.text}`}>
        {cfg.label}
      </span>
    </div>
  );
};

export const BarraProgresso: React.FC<{ percentual: number }> = ({
  percentual,
}) => {
  const pct = Math.max(0, Math.min(1, percentual));
  const fill = pct < 0.2 ? 'var(--vermelho-ponto)' : 'var(--verde-ponto)';

  return (
    <div className="w-full h-1 bg-[var(--fundo-secundario)] overflow-hidden">
      <svg className="w-full h-1 block" preserveAspectRatio="none">
        <rect x="0" y="0" height="4" width={`${pct * 100}%`} fill={fill} />
      </svg>
    </div>
  );
};

export const Separador: React.FC<{ className?: string }> = ({
  className = '',
}) => <div className={`w-full h-px bg-[var(--borda)] ${className}`} />;

export const BotaoTema: React.FC<{
  tema: TemaNome;
  onAlternar: () => void;
}> = ({ tema, onAlternar }) => {
  const icone = tema === 'claro' ? '☾' : '☀';
  const titulo = tema === 'claro' ? 'Modo escuro' : 'Modo claro';

  return (
    <button
      type="button"
      onClick={onAlternar}
      title={titulo}
      aria-label={titulo}
      className="px-2 py-1 text-[13px] leading-none text-[var(--texto)] bg-[var(--fundo)] hover:bg-[var(--fundo-terciario)] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--foco-borda)]"
    >
      {icone}
    </button>
  );
};
