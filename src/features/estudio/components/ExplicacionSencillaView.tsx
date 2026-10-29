import React from 'react';
import { View } from 'react-native';

import { Texto } from '@/components/ui/Texto';

/**
 * ExplicacionSencillaView — paráfrasis moderna, 3–5 líneas (§C.3).
 */
export interface ExplicacionSencillaViewProps {
  texto: string;
  tamanoTexto: number;
}

export function ExplicacionSencillaView({ texto, tamanoTexto }: ExplicacionSencillaViewProps) {
  const cuerpo = Math.max(14, tamanoTexto - 6);
  return (
    <View>
      <Texto fuente="serif" tamano={cuerpo + 4} lineHeight={Math.round((cuerpo + 4) * 1.55)}>
        {texto}
      </Texto>
    </View>
  );
}

export default ExplicacionSencillaView;
