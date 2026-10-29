import type { ViewStyle } from 'react-native';

/**
 * Tokens de diseño — paletas, espaciado, radios y sombras (§F.1).
 * NUNCA hardcodear colores/espacios fuera de src/theme.
 */

export interface Paleta {
  fondo: string;
  superficie: string;
  texto: string;
  textoSecundario: string;
  acento: string;
  acentoProfundo: string;
  peligro: string;
  borde: string;
}

/** Paleta «Pergamino» (tema claro, por defecto). */
export const PEGAMINO: Paleta = {
  fondo: '#F7F2E7',
  superficie: '#FFFDF6',
  texto: '#2A211A',
  textoSecundario: '#8A7A66',
  acento: '#A67C3D',
  acentoProfundo: '#7A5A2E',
  peligro: '#B4453A',
  borde: '#E4D9C4',
};

/** Paleta «Nocturna» (tema oscuro). */
export const NOCTURNA: Paleta = {
  fondo: '#0D1117',
  superficie: '#161B22',
  texto: '#EDE4D3',
  textoSecundario: '#9AA0AA',
  acento: '#D6B98A',
  acentoProfundo: '#E8D5B0',
  peligro: '#E06C5F',
  borde: '#2A313C',
};

export type NombreTema = 'pergamino' | 'nocturna';

export const ESPACIADO = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const RADIOS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/**
 * Composición de la tarjeta de compartir (§F.4): color de texto/acento sobre
 * cada fondo y color de muestra (swatch) en la fila de fondos.
 */
export const COMPOR_TARJETA = {
  pergamino: { texto: '#2A211A', acento: '#7A5A2E', swatch: '#F7F2E7', interior: '#FFFDF6' },
  nocturna: { texto: '#EDE4D3', acento: '#D6B98A', swatch: '#0D1117', interior: '#161B22' },
  oro: { texto: '#2A211A', acento: '#7A5A2E', swatch: '#C49C54', interior: '#D6B98A' },
} as const;

export const SOMBRAS = {
  suave: {
    shadowColor: '#1A1206',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  media: {
    shadowColor: '#1A1206',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  elevada: {
    shadowColor: '#1A1206',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
} as const satisfies Record<string, ViewStyle>;
