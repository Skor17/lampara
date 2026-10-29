import React from 'react';
import { Animated, Pressable, View } from 'react-native';

import type { Verse, VerseReference } from '@/domain/tipos/biblia';
import { formatearReferencia } from '@/lib/formateo';
import { ESPACIADO } from '@/theme/tokens';
import { REGLAS_TIPO } from '@/theme/tipografia';
import { DURACIONES, SPRINGS } from '@/theme/animaciones';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { ChipReferencia } from '@/components/ui/ChipReferencia';
import { ActionRail } from './ActionRail';

/**
 * ParrafoCard — página del feed en modo 'parrafo' (§F.2).
 * Mismo esqueleto que VerseCard; los versículos del párrafo se muestran como
 * bloques separados por ESPACIADO.md. El chip usa la referencia del primer
 * versículo (con rangoVersiculos → «SALMO 23:1–4»).
 */
export interface ParrafoCardProps {
  referencia: VerseReference;
  versiculos: Verse[];
  versionAbrev: string;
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

export const ParrafoCard = React.memo(function ParrafoCard({
  referencia,
  versiculos,
  versionAbrev,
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
}: ParrafoCardProps) {
  const { colores } = useTema();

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
        accessibilityLabel={`Estudiar ${formatearReferencia(referencia)}`}
      >
        <View style={{ gap: ESPACIADO.xl, alignItems: 'center' }}>
          <ChipReferencia referencia={referencia} versionAbrev={versionAbrev} />
          <Animated.ScrollView
            style={{ width: '100%' }}
            contentContainerStyle={{
              opacity: opacidad,
              transform: [{ translateY }],
              gap: ESPACIADO.md,
              flexGrow: 1,
              justifyContent: 'center',
            }}
            showsVerticalScrollIndicator={false}
          >
            {versiculos.map((v) => (
              <Texto
                key={v.versiculo}
                tamano={tamanoTexto}
                fuente="serif"
                lineHeight={Math.round(tamanoTexto * REGLAS_TIPO.lineHeightVersiculo)}
                letterSpacing={REGLAS_TIPO.letterSpacingVersiculo}
                textAlign="center"
              >
                {v.texto}
              </Texto>
            ))}
          </Animated.ScrollView>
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

export default ParrafoCard;
