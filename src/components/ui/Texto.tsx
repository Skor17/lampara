import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { FUENTES } from '@/theme/tipografia';
import { useTema } from '@/hooks/useTema';

/**
 * Texto — wrapper tipográfico (átomo).
 * - fuente: 'ui' | 'serif' | 'serifBold' | 'serifItalic'
 * - color por omisión: texto de la paleta activa
 */
export interface TextoProps {
  tamano?: number;
  fuente?: 'ui' | 'serif' | 'serifBold' | 'serifItalic';
  peso?: 'normal' | 'medium' | 'semibold';
  color?: string;
  lineHeight?: number;
  letterSpacing?: number;
  estilo?: TextStyle;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify';
  accessibilityRole?: 'text' | 'header' | 'button' | 'none';
  accessible?: boolean;
  children?: React.ReactNode;
}

export function Texto({
  tamano,
  fuente = 'ui',
  peso,
  color,
  lineHeight,
  letterSpacing,
  estilo,
  style,
  numberOfLines,
  textAlign,
  children,
  ...resto
}: TextoProps) {
  const { colores } = useTema();

  const familia =
    fuente === 'serif'
      ? FUENTES.serif.regular
      : fuente === 'serifBold'
        ? FUENTES.serif.semiBold
        : fuente === 'serifItalic'
          ? FUENTES.serif.italic
          : FUENTES.ui;

  const estiloBase: TextStyle = {
    fontFamily: familia,
    color: color ?? colores.texto,
    ...(tamano ? { fontSize: tamano } : null),
    ...(lineHeight ? { lineHeight } : null),
    ...(letterSpacing !== undefined ? { letterSpacing } : null),
    ...(estilo ?? null),
  };

  return (
    <Text
      {...resto}
      numberOfLines={numberOfLines}
      textAlign={textAlign}
      style={[estiloBase, style]}
    >
      {children}
    </Text>
  );
}

export default Texto;
