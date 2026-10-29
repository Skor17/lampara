import React from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Ionicons, type ComponentProps } from '@expo/vector-icons';

import type { DiscoveryCard, TipoDiscoveryCard } from '@/domain/tipos/descubrir';
import { formatearReferencia } from '@/lib/formateo';
import { ESPACIADO, RADIOS, SOMBRAS } from '@/theme/tokens';
import { DURACIONES, SPRINGS } from '@/theme/animaciones';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { ChipReferencia } from '@/components/ui/ChipReferencia';

/**
 * DiscoveryCardView — una tarjeta de Descubrir (§F.3).
 * - React.memo; entrada animada al enFoco (fade + translateY), anulable.
 * - Cabecera: icono de tipo en círculo 40 pt + título serif semiBold 22.
 * - Pie (si versoReferencia): ChipReferencia pulsable + «Ver versículo →».
 * - Tipo 'verso-aleatorio': versículo grande centrado + pie «¿Lo habías meditado antes?».
 */
type NombreIcono = ComponentProps<typeof Ionicons>['name'];

const ICONOS_TIPO: Record<TipoDiscoveryCard, NombreIcono> = {
  'verso-aleatorio': 'sparkles',
  'contexto-historico': 'earth',
  cultura: 'chatbubbles',
  'dato-curioso': 'bulb',
};

export interface DiscoveryCardViewProps {
  tarjeta: DiscoveryCard;
  enFoco: boolean;
  animaciones: boolean;
  onPulsarRef: (ref: NonNullable<DiscoveryCard['versoReferencia']>) => void;
}

export const DiscoveryCardView = React.memo(function DiscoveryCardView({
  tarjeta,
  enFoco,
  animaciones,
  onPulsarRef,
}: DiscoveryCardViewProps) {
  const { colores } = useTema();
  const icono = ICONOS_TIPO[tarjeta.tipo];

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
    <View style={{ flex: 1, backgroundColor: colores.fondo, paddingHorizontal: ESPACIADO.lg, paddingTop: ESPACIADO.xl }}>
      <Animated.View
        style={[
          {
            flex: 1,
            backgroundColor: colores.superficie,
            borderRadius: RADIOS.xl,
            paddingVertical: ESPACIADO.xxl,
            paddingHorizontal: ESPACIADO.xl,
            opacity: opacidad,
            transform: [{ translateY }],
            overflow: 'hidden',
          },
          SOMBRAS.media,
        ]}
      >
        <View style={{ gap: ESPACIADO.lg }}>
          {/* Cabecera: icono en círculo 40 pt + título */}
          <View style={{ alignItems: 'center', gap: ESPACIADO.md }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: `${colores.acento}1A`,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name={icono} size={20} color={colores.acento} />
            </View>
            <Texto fuente="serifBold" tamano={22} textAlign="center" numberOfLines={2}>
              {tarjeta.titulo}
            </Texto>
          </View>

          {/* Cuerpo */}
          {tarjeta.tipo === 'verso-aleatorio' ? (
            <View style={{ alignItems: 'center', gap: ESPACIADO.lg, flex: 1, justifyContent: 'center' }}>
              <Texto fuente="serif" tamano={24} lineHeight={Math.round(24 * 1.55)} textAlign="center">
                «{tarjeta.contenido}»
              </Texto>
              <Texto tamano={14} color={colores.textoSecundario} textAlign="center">
                ¿Lo habías meditado antes?
              </Texto>
            </View>
          ) : (
            <Texto tamano={16} lineHeight={Math.round(16 * 1.5)} style={{ flexShrink: 1 }}>
              {tarjeta.contenido}
            </Texto>
          )}

          {/* Pie: enlace al versículo */}
          {tarjeta.versoReferencia ? (
            <View style={{ alignItems: 'center', gap: ESPACIADO.sm, marginTop: 'auto' }}>
              <ChipReferencia referencia={tarjeta.versoReferencia} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Ver ${formatearReferencia(tarjeta.versoReferencia)} en el feed`}
                onPress={() => onPulsarRef(tarjeta.versoReferencia!)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Texto tamano={14} color={colores.acento}>
                  Ver versículo
                </Texto>
                <Ionicons name="arrow-forward" size={14} color={colores.acento} />
              </Pressable>
            </View>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
});

export default DiscoveryCardView;
