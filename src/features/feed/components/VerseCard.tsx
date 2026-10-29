import React from 'react';
import { Animated, Pressable, View } from 'react-native';

import type { Verse, VerseReference } from '@/domain/tipos/biblia';
import { VERSIONES_META } from '@/domain/const/versiones';
import { formatearReferencia } from '@/lib/formateo';
import { ESPACIADO } from '@/theme/tokens';
import { REGLAS_TIPO } from '@/theme/tipografia';
import { DURACIONES, SPRINGS } from '@/theme/animaciones';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { ChipReferencia } from '@/components/ui/ChipReferencia';
import { ActionRail } from './ActionRail';

/**
 * VerseCard — página del feed: chip + versículo + rail + hint (§F.2).
 * - React.memo; sin estado propio.
 * - Entrada (al enFoco): fade opacity 0→1 + translateY 14→0 del bloque de texto.
 * - Se anula si preferencias.animaciones === false.
 * - Tocar el cuerpo abre StudySheet; el rail tiene sus propios hit-areas (44 pt).
 */
export interface VerseCardProps {
  verso: Verse;
  enFoco: boolean;
  tamanoTexto: number;
  animaciones: boolean;
  esFavorito: boolean;
  esMarcador: boolean;
  conteoNotas: number;
  onEstudio: () => void;
  onFavoritar: () => void;
  onMarcar: () => void;
  onNotas: () => void;
  onCompartir: () => void;
}

export const VerseCard = React.memo(function VerseCard({
  verso,
  enFoco,
  tamanoTexto,
  animaciones,
  esFavorito,
  esMarcador,
  conteoNotas,
  onEstudio,
  onFavoritar,
  onMarcar,
  onNotas,
  onCompartir,
}: VerseCardProps) {
  const { colores } = useTema();
  const versionAbrev =
    VERSIONES_META.find((v) => v.id === verso.versionId)?.abreviatura ?? verso.versionId;

  const ref: VerseReference = {
    libroId: verso.libroId,
    capitulo: verso.capitulo,
    versiculo: verso.versiculo,
  };

  const opacidad = React.useRef(new Animated.Value(animaciones ? 0 : 1)).current;
  const translateY = React.useRef(new Animated.Value(animaciones ? 14 : 0)).current;

  React.useEffect(() => {
    if (!enFoco) return;
    if (!animaciones) {
      opacidad.setValue(1);
      translateY.setValue(0);
      return;
    }
    opacidad.setValue(0);
    translateY.setValue(14);
    Animated.parallel([
      Animated.timing(opacidad, {
        toValue: 1,
        duration: DURACIONES.fadePagina,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        ...SPRINGS.entrada,
        useNativeDriver: true,
      }),
    ]).start();
  }, [enFoco, animaciones, opacidad, translateY]);

  return (
    <View style={{ flex: 1, backgroundColor: colores.fondo, justifyContent: 'center' }}>
      <Pressable
        style={{ flex: 1, justifyContent: 'center', paddingHorizontal: ESPACIADO.xxl }}
        onPress={onEstudio}
        accessibilityRole="button"
        accessibilityLabel={`Estudiar ${formatearReferencia(ref)}`}
      >
        <View style={{ gap: ESPACIADO.xl, alignItems: 'center' }}>
          <ChipReferencia referencia={ref} versionAbrev={versionAbrev} />
          <Animated.View style={{ opacity: opacidad, transform: [{ translateY }] }}>
            <Texto
              tamano={tamanoTexto}
              fuente="serif"
              lineHeight={Math.round(tamanoTexto * REGLAS_TIPO.lineHeightVersiculo)}
              letterSpacing={REGLAS_TIPO.letterSpacingVersiculo}
              textAlign="center"
            >
              {verso.texto}
            </Texto>
          </Animated.View>
        </View>
        <View style={{ position: 'absolute', bottom: ESPACIADO.md, alignSelf: 'center' }}>
          <Texto tamano={12} color={colores.textoSecundario} textAlign="center">
            Toca el texto para estudiar
          </Texto>
        </View>
      </Pressable>

      <ActionRail
        esFavorito={esFavorito}
        esMarcador={esMarcador}
        conteoNotas={conteoNotas}
        onFavoritar={onFavoritar}
        onMarcar={onMarcar}
        onNotas={onNotas}
        onCompartir={onCompartir}
        onEstudio={onEstudio}
      />
    </View>
  );
});

export default VerseCard;
