import React from 'react';
import { View } from 'react-native';

import type { PalabraOriginal } from '@/domain/tipos/estudio';
import { ESPACIADO, SOMBRAS } from '@/theme/tokens';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';

/**
 * WordCard — una palabra clave del idioma original (§C.3).
 * Layout: palabra original (serif 24) → translit + IPA (13, secundario)
 * → definición (14) → uso en el texto (13, itálica).
 */
export interface WordCardProps {
  palabra: PalabraOriginal;
}

export function WordCard({ palabra }: WordCardProps) {
  const { colores } = useTema();
  return (
    <View style={[{ gap: ESPACIADO.xs }, SOMBRAS.suave]}>
      <Texto fuente="serif" tamano={24} color={colores.acentoProfundo}>
        {palabra.palabraOriginal}
      </Texto>
      <Texto tamano={13} color={colores.textoSecundario}>
        {palabra.transliteracion} · {palabra.transliteracionIPA}
        {palabra.fueroStrong ? ` · ${palabra.fueroStrong}` : ''}
      </Texto>
      <Texto tamano={14} lineHeight={Math.round(14 * 1.5)}>
        {palabra.definicion}
      </Texto>
      <Texto fuente="serifItalic" tamano={13} color={colores.textoSecundario}>
        {palabra.usoEnElTexto}
      </Texto>
    </View>
  );
}

export default WordCard;
