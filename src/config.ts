export type ThemeName = 'claro' | 'escuro';

export interface ThemeColors {
  fundo: string;
  fundo_secundario: string;
  fundo_terciario: string;
  borda: string;
  texto: string;
  texto_suave: string;
  texto_dica: string;
  verde_fundo: string;
  verde_texto: string;
  verde_ponto: string;
  amarelo_fundo: string;
  amarelo_texto: string;
  amarelo_ponto: string;
  vermelho_fundo: string;
  vermelho_texto: string;
  vermelho_ponto: string;
  aba_ativa: string;
  aba_inativa: string;
  botao_fundo: string;
  botao_texto: string;
  foco_borda: string;
  botao_hover: string;
  btn_secundario_hover: string;
}

export const TEMAS: Record<ThemeName, ThemeColors> = {
  claro: {
    fundo: '#FFFFFF',
    fundo_secundario: '#F5F5F3',
    fundo_terciario: '#EEEDE9',
    borda: '#E0DED7',
    texto: '#1A1A18',
    texto_suave: '#888780',
    texto_dica: '#AAAAAA',

    verde_fundo: '#E1F5EE',
    verde_texto: '#0F6E56',
    verde_ponto: '#1D9E75',

    amarelo_fundo: '#FAEEDA',
    amarelo_texto: '#854F0B',
    amarelo_ponto: '#EF9F27',

    vermelho_fundo: '#FCEBEB',
    vermelho_texto: '#A32D2D',
    vermelho_ponto: '#E24B4A',

    aba_ativa: '#1A1A18',
    aba_inativa: '#888780',
    botao_fundo: '#1A1A18',
    botao_texto: '#FFFFFF',

    foco_borda: '#4A90D9',
    botao_hover: '#2D2D2A',
    btn_secundario_hover: '#DDDBD5',
  },
  escuro: {
    fundo: '#1C1C1E',
    fundo_secundario: '#2C2C2E',
    fundo_terciario: '#3A3A3C',
    borda: '#48484A',
    texto: '#F2F2F7',
    texto_suave: '#AEAEB2',
    texto_dica: '#636366',

    verde_fundo: '#0D3B2E',
    verde_texto: '#30D158',
    verde_ponto: '#30D158',

    amarelo_fundo: '#3D2F00',
    amarelo_texto: '#FFD60A',
    amarelo_ponto: '#FFD60A',

    vermelho_fundo: '#3D0F0F',
    vermelho_texto: '#FF453A',
    vermelho_ponto: '#FF453A',

    aba_ativa: '#F2F2F7',
    aba_inativa: '#636366',
    botao_fundo: '#F2F2F7',
    botao_texto: '#1C1C1E',

    foco_borda: '#64B5F6',
    botao_hover: '#DADADE',
    btn_secundario_hover: '#4A4A4C',
  },
};

const PREFS_KEY = 'cronometro_preferencias';

export function carregarTemaInicial(): ThemeName {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { tema?: string };
      if (parsed.tema === 'claro' || parsed.tema === 'escuro') {
        return parsed.tema;
      }
    }
  } catch {
    // fallback to preferencias.json default
  }
  return 'escuro';
}

export function salvarTema(tema: ThemeName): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ tema }));
  } catch {
    // ignore storage errors
  }
}
