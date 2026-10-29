import React from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';

import type { VerseReference } from '@/domain/tipos/biblia';
import { formatearReferencia } from '@/lib/formateo';
import { ESPACIADO, RADIOS } from '@/theme/tokens';
import { useTema } from '@/hooks/useTema';
import { Texto } from './Texto';

/**
 * ChipReferencia — chip "JUAN 3:16 · RVR1960".
 * Mayúsculas, 12 pt, letterSpacing 2, color acento.
 */
export interface ChipReferenciaProps {
  /** `ref` es prop reservada de JSX → se llama `referencia`. */
  referencia: VerseReference;
  versionAbrev?: string;
  pulsable?: boolean;
  onPulsar?: () => void;
  estilo?: ViewStyle;
}

export function ChipReferencia({ referencia, versionAbrev, pulsable = false, onPulsar, estilo }: ChipReferenciaProps) {
  const { colores } = useTema();

  const etiqueta = `${formatearReferencia(referencia)}${versionAbrev ? ` · ${versionAbrev}` : ''}`.toUpperCase();

  const contenido = (
    <View
      style={{
        alignSelf: 'center',
        paddingHorizontal: ESPACIADO.lg,
        paddingVertical: ESPACIADO.sm,
        borderRadius: RADIOS.pill,
        borderWidth: 1,
        borderColor: colores.borde,
        backgroundColor: `${colores.acento}14`,
        ...estilo,
      }}
    >
      <Texto
        tamano={12}
        letterSpacing={2}
        color={colores.acento}
        estilo={{ fontWeight: '600' }}
      >
        {etiqueta}
      </Texto>
    </View>
  );

  if (!pulsable || !onPulsar) {
    return contenido;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ir a ${formatearReferencia(referencia)}`}
      onPress={onPulsar}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, alignSelf: 'center' })}
    >
      {contenido}
    </Pressable>
  );
}

export default ChipReferencia;
