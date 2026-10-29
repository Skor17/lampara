import React from 'react';
import { View } from 'react-native';

import type { StudyData } from '@/domain/tipos/estudio';
import { ESPACIADO } from '@/theme/tokens';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';

/**
 * EstudioProfundoView — tres bloques con subtítulo (§C.3):
 * Contexto histórico / Significado / Aplicación.
 */
export interface EstudioProfundoViewProps {
  datos: StudyData['estudioProfundo'];
  tamanoTexto: number;
}

export function EstudioProfundoView({ datos, tamanoTexto }: EstudioProfundoViewProps) {
  const { colores } = useTema();
  const cuerpo = Math.max(14, tamanoTexto - 6);

  const bloques: Array<{ titulo: string; texto: string }> = [
    { titulo: 'Contexto histórico', texto: datos.contextoHistorico },
    { titulo: 'Significado', texto: datos.significado },
    { titulo: 'Aplicación', texto: datos.aplicacion },
  ];

  return (
    <View style={{ gap: ESPACIADO.xl }}>
      {bloques.map((b) => (
        <View key={b.titulo} style={{ gap: ESPACIADO.sm }}>
          <Texto fuente="serifBold" tamano={18} color={colores.acentoProfundo}>
            {b.titulo}
          </Texto>
          <Texto tamano={cuerpo} lineHeight={Math.round(cuerpo * 1.5)}>
            {b.texto}
          </Texto>
        </View>
      ))}
    </View>
  );
}

export default EstudioProfundoView;
