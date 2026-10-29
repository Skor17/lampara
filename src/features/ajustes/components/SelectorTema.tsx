/**
 * SelectorTema — interruptor «Tema nocturno» (Pergamino ↔ Nocturna) (F5).
 */
import React from 'react';
import { Pressable, View } from 'react-native';

import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { ESPACIADO, RADIOS } from '@/theme/tokens';

export interface SelectorTemaProps {
  oscuro: boolean;
  onCambio: (o: boolean) => void;
}

export function SelectorTema({ oscuro, onCambio }: SelectorTemaProps) {
  const { colores } = useTema();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ gap: 2 }}>
        <Texto tamano={15}>Tema nocturno</Texto>
        <Texto tamano={12} color={colores.textoSecundario}>
          {oscuro ? 'Nocturna' : 'Pergamino'}
        </Texto>
      </View>

      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: oscuro }}
        accessibilityLabel="Cambiar tema"
        onPress={() => onCambio(!oscuro)}
        style={({ pressed }) => ({
          opacity: pressed ? 0.85 : 1,
          width: 52,
          height: 32,
          borderRadius: RADIOS.pill,
          backgroundColor: oscuro ? colores.acento : colores.borde,
          alignItems: 'center',
          justifyContent: oscuro ? 'flex-end' : 'flex-start',
          padding: 2,
        })}
      >
        <View
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            backgroundColor: oscuro ? '#0D1117' : '#FFFFFF',
          }}
        />
      </Pressable>
    </View>
  );
}

export default SelectorTema;
