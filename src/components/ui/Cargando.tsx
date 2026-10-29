import React from 'react';
import { ActivityIndicator, View, type ViewStyle } from 'react-native';

import { ESPACIADO } from '@/theme/tokens';
import { useTema } from '@/hooks/useTema';
import { Texto } from './Texto';

/**
 * Cargando — spinner + texto (átomo).
 */
export interface CargandoProps {
  texto?: string;
  estilo?: ViewStyle;
}

export function Cargando({ texto, estilo }: CargandoProps) {
  const { colores } = useTema();
  return (
    <View style={[{ alignItems: 'center', justifyContent: 'center', gap: ESPACIADO.md, padding: ESPACIADO.lg }, estilo]}>
      <ActivityIndicator size="large" color={colores.acento} />
      {texto ? (
        <Texto tamano={14} color={colores.textoSecundario}>
          {texto}
        </Texto>
      ) : null}
    </View>
  );
}

export default Cargando;
