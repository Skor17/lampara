import React from 'react';
import { View } from 'react-native';

import type { EstudioIdiomaOriginal } from '@/domain/tipos/estudio';
import { ESPACIADO } from '@/theme/tokens';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { WordCard } from './WordCard';

/**
 * IdiomaOriginalView — frase original + transliteración + lista de WordCard (§C.3).
 */
export interface IdiomaOriginalViewProps {
  datos: EstudioIdiomaOriginal;
}

const ETIQUETAS_IDIOMA: Record<EstudioIdiomaOriginal['lenguaje'], string> = {
  hebreo: 'Hebreo',
  griego: 'Griego',
  arameo: 'Arameo',
};

export function IdiomaOriginalView({ datos }: IdiomaOriginalViewProps) {
  const { colores } = useTema();

  return (
    <View style={{ gap: ESPACIADO.lg }}>
      <Texto tamano={12} letterSpacing={2} color={colores.textoSecundario}>
        {ETIQUETAS_IDIOMA[datos.lenguaje].toUpperCase()}
      </Texto>

      {datos.fraseOriginal ? (
        <View style={{ gap: ESPACIADO.xs }}>
          <Texto fuente="serif" tamano={22} color={colores.acentoProfundo} lineHeight={Math.round(22 * 1.5)}>
            {datos.fraseOriginal}
          </Texto>
          {datos.transliteracionFrase ? (
            <Texto fuente="serifItalic" tamano={14} color={colores.textoSecundario}>
              {datos.transliteracionFrase}
            </Texto>
          ) : null}
        </View>
      ) : null}

      {datos.palabras.map((p) => (
        <WordCard key={`${p.palabraOriginal}-${p.fueroStrong ?? p.transliteracion}`} palabra={p} />
      ))}
    </View>
  );
}

export default IdiomaOriginalView;
