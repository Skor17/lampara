import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { VerseReference } from '@/domain/tipos/biblia';
import { formatearReferencia } from '@/lib/formateo';
import { ESPACIADO, RADIOS } from '@/theme/tokens';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';

/**
 * RelacionadosView — referencias cruzadas editoriales (§C.3).
 * Fila: formatearReferencia(ref) + chevron; al pulsar → onPulsar
 * (cierra la sheet y navega el feed a ese versículo).
 */
export interface RelacionadosViewProps {
  refs: VerseReference[];
  onPulsar: (ref: VerseReference) => void;
}

export function RelacionadosView({ refs, onPulsar }: RelacionadosViewProps) {
  const { colores } = useTema();

  return (
    <View style={{ gap: ESPACIADO.sm }}>
      {refs.map((r, i) => {
        const clave = `${r.libroId}_${r.capitulo}_${r.versiculo ?? 0}_${i}`;
        return (
          <Pressable
            key={clave}
            accessibilityRole="button"
            accessibilityLabel={`Ir a ${formatearReferencia(r)}`}
            onPress={() => onPulsar(r)}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: ESPACIADO.md,
              paddingHorizontal: ESPACIADO.lg,
              paddingVertical: ESPACIADO.md,
              borderRadius: RADIOS.md,
              backgroundColor: colores.superficie,
              borderWidth: 1,
              borderColor: colores.borde,
            })}
          >
            <Texto fuente="serif" tamano={16}>
              {formatearReferencia(r)}
            </Texto>
            <Ionicons name="chevron-forward" size={18} color={colores.acento} />
          </Pressable>
        );
      })}
    </View>
  );
}

export default RelacionadosView;
