import { Platform } from 'react-native';

/**
 * Tipografía (§F.1).
 * - serif: Cormorant Garamond (TTFs en assets/fonts, cargados vía expo-font).
 * - ui: sans-serif del sistema.
 */
export const FUENTES = {
  serif: {
    regular: 'CormorantGaramond-Regular',
    semiBold: 'CormorantGaramond-SemiBold',
    italic: 'CormorantGaramond-Italic',
  },
  ui: Platform.select({ ios: 'System', android: 'sans-serif', default: 'sans-serif' }),
} as const;

export type FuenteNombre =
  | typeof FUENTES.serif.regular
  | typeof FUENTES.serif.semiBold
  | typeof FUENTES.serif.italic
  | typeof FUENTES.ui;

export interface EscalasTipografia {
  versiculo: number; // texto del versículo (escala con tamanoTexto)
  referencia: number; // chip de referencia
  tituloPantalla: number; // títulos fijos
  tituloSeccion: number; // títulos de pestañas/sheets
  cuerpo: number; // textos de estudio, notas
  pie: number; // hints, etiquetas
}

/** Escalas derivadas del tamaño de texto del usuario (16–28, default 20). */
export function escalas(tamanoBase: number): EscalasTipografia {
  return {
    versiculo: tamanoBase,
    referencia: Math.round(tamanoBase * 0.6),
    tituloPantalla: 26,
    tituloSeccion: 20,
    cuerpo: Math.max(14, tamanoBase - 6),
    pie: 12,
  };
}

/** Reglas de línea/espaciado de letra (§F.1). */
export const REGLAS_TIPO = {
  lineHeightVersiculo: 1.55,
  lineHeightCuerpo: 1.5,
  letterSpacingVersiculo: 0.3,
} as const;
