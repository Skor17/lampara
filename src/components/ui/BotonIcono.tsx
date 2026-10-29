import React, { useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import { Ionicons, type ComponentProps } from '@expo/vector-icons';

import { ESPACIADO, RADIOS } from '@/theme/tokens';
import { SPRINGS } from '@/theme/animaciones';
import { useTema } from '@/hooks/useTema';

type NombreIcono = ComponentProps<typeof Ionicons>['name'];

/**
 * BotonIcono — botón circular 44 pt (rail estilo TikTok).
 * - Escala de presión local (spring `presion`, 1 → 0.92).
 * - badge numérico opcional (sobre el icono).
 * - accessibilityLabel siempre presente (prop etiqueta).
 */
export interface BotonIconoProps {
  icono: NombreIcono;
  iconoActivo?: NombreIcono; // variante rellena (p. ej. 'heart' ante 'heart-outline')
  etiqueta?: string; // texto bajo el icono (10 pt) + accessibilityLabel
  activo?: boolean;
  badge?: number;
  onPulsar: () => void;
  dimension?: number; // defecto 44
}

export function BotonIcono({
  icono,
  iconoActivo,
  etiqueta,
  activo = false,
  badge,
  onPulsar,
  dimension = 44,
}: BotonIconoProps) {
  const { colores } = useTema();
  const escala = useRef(new Animated.Value(1)).current;

  const animarPresion = (valor: number) =>
    Animated.spring(escala, {
      toValue: valor,
      ...SPRINGS.presion,
      useNativeDriver: true,
    }).start();

  const nombreIcono = activo && iconoActivo ? iconoActivo : icono;
  const colorIcono = activo ? colores.acento : colores.textoSecundario;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta ?? String(icono)}
      onPressIn={() => animarPresion(0.92)}
      onPressOut={() => animarPresion(1)}
      onPress={onPulsar}
      style={{ alignItems: 'center', gap: ESPACIADO.xs }}
    >
      <Animated.View
        style={{
          width: dimension,
          height: dimension,
          borderRadius: dimension / 2,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: activo ? colores.acento : 'transparent',
          backgroundColor: activo ? `${colores.acento}1A` : 'transparent',
          transform: [{ scale: escala }],
        }}
      >
        <Ionicons name={nombreIcono} size={22} color={colorIcono} />
        {badge !== undefined && badge > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              minWidth: 16,
              height: 16,
              borderRadius: RADIOS.pill,
              backgroundColor: colores.acento,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 4,
            }}
          >
            <Animated.Text style={{ fontSize: 9, color: '#FFFFFF', fontWeight: '600' }}>
              {badge}
            </Animated.Text>
          </Animated.View>
        ) : null}
      </Animated.View>
      {etiqueta ? (
        <Animated.Text
          style={{
            fontSize: 10,
            color: activo ? colores.acento : colores.textoSecundario,
            transform: [{ scale: escala }],
          }}
        >
          {etiqueta}
        </Animated.Text>
      ) : null}
    </Pressable>
  );
}

export default BotonIcono;
