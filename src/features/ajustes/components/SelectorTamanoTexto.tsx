/**
 * SelectorTamanoTexto — tamaño de texto (F5).
 * - Botones A− / A+ (paso 1, rango 16–28, con clamp) — decisión: sin slider
 *   (evita @react-native-community/slider).
 * - Vista previa en vivo de «Lámpara a mis pies es tu palabra» a `valor` pt.
 */
import React from 'react';
import { Pressable, View } from 'react-native';

import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { ESPACIADO, RADIOS } from '@/theme/tokens';

const TAMANO_MIN = 16;
const TAMANO_MAX = 28;
const PASO = 1;

export interface SelectorTamanoTextoProps {
  valor: number;
  onCambio: (n: number) => void;
}

export function SelectorTamanoTexto({ valor, onCambio }: SelectorTamanoTextoProps) {
  const { colores } = useTema();

  const cambiar = (delta: number) => {
    onCambio(Math.min(TAMANO_MAX, Math.max(TAMANO_MIN, valor + delta)));
  };

  return (
    <View style={{ gap: ESPACIADO.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: ESPACIADO.xl }}>
        {/* A− */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reducir tamaño de texto"
          disabled={valor <= TAMANO_MIN}
          onPress={() => cambiar(-PASO)}
          style={({ pressed }) => ({
            opacity: (pressed ? 0.8 : 1) * (valor <= TAMANO_MIN ? 0.4 : 1),
            width: 56,
            height: 44,
            borderRadius: RADIOS.md,
            borderWidth: 1,
            borderColor: colores.borde,
            backgroundColor: colores.superficie,
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          <Texto tamano={22} color={colores.texto} estilo={{ fontWeight: '600' }}>
            A−
          </Texto>
        </Pressable>

        <View style={{ alignItems: 'center', gap: 2 }}>
          <Texto fuente="serifBold" tamano={22}>
            {valor}
          </Texto>
          <Texto tamano={11} color={colores.textoSecundario}>
            pt
          </Texto>
        </View>

        {/* A+ */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Aumentar tamaño de texto"
          disabled={valor >= TAMANO_MAX}
          onPress={() => cambiar(PASO)}
          style={({ pressed }) => ({
            opacity: (pressed ? 0.8 : 1) * (valor >= TAMANO_MAX ? 0.4 : 1),
            width: 56,
            height: 44,
            borderRadius: RADIOS.md,
            borderWidth: 1,
            borderColor: colores.borde,
            backgroundColor: colores.superficie,
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          <Texto tamano={16} color={colores.texto} estilo={{ fontWeight: '600' }}>
            A+
          </Texto>
        </Pressable>
      </View>

      {/* Vista previa en vivo */}
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: ESPACIADO.xl,
          paddingHorizontal: ESPACIADO.lg,
          backgroundColor: colores.superficie,
          borderRadius: RADIOS.lg,
          borderWidth: 1,
          borderColor: colores.borde,
        }}
      >
        <Texto fuente="serif" tamano={valor} lineHeight={Math.round(valor * 1.55)} textAlign="center">
          Lámpara a mis pies es tu palabra
        </Texto>
      </View>
    </View>
  );
}

export default SelectorTamanoTexto;
