import React, { useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { SavedItem } from '@/domain/tipos/biblioteca';
import { formatearFecha, formatearReferencia } from '@/lib/formateo';
import { ESPACIADO, RADIOS, SOMBRAS } from '@/theme/tokens';
import { SPRINGS } from '@/theme/animaciones';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';

/**
 * SavedItemRow — fila de la Biblioteca (§C.5).
 * - referencia formateada (serif 16) + extracto (nota: 2 líneas; favorito/marcador: texto si está en el dataset, si no «—») + fecha (12, secundaria).
 * - Pulgar largo → confirmación inline → onEliminar (borrado instantáneo y persistido).
 */
export interface SavedItemRowProps {
  item: SavedItem;
  extracto?: string; // texto del versículo si está en el dataset (null → «—»)
  onPulsar: () => void;
  onEliminar: () => void;
}

export function SavedItemRow({ item, extracto, onPulsar, onEliminar }: SavedItemRowProps) {
  const { colores } = useTema();
  const [confirmando, setConfirmando] = useState(false);
  const escala = useRef(new Animated.Value(1)).current;

  const fecha = item.tipo === 'nota' ? item.actualizadoEn : item.agregadoEn;
  const etiquetaTipo =
    item.tipo === 'favorito' ? 'Favorito' : item.tipo === 'marcador' ? 'Marcador' : 'Nota';

  const animarPresion = (v: number) =>
    Animated.spring(escala, { toValue: v, ...SPRINGS.presion, useNativeDriver: true }).start();

  return (
    <Animated.View style={{ transform: [{ scale: escala }], ...SOMBRAS.suave }}>
      {confirmando ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: ESPACIADO.md,
            backgroundColor: colores.superficie,
            borderRadius: RADIOS.md,
            borderWidth: 1,
            borderColor: colores.peligro,
            padding: ESPACIADO.md,
          }}
        >
          <Texto tamano={14} color={colores.peligro} style={{ flex: 1 }}>
            ¿Eliminar «{formatearReferencia(item.referencia)}»?
          </Texto>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancelar eliminación"
            onPress={() => setConfirmando(false)}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
              paddingHorizontal: ESPACIADO.md,
              paddingVertical: ESPACIADO.xs,
              borderRadius: RADIOS.pill,
              borderWidth: 1,
              borderColor: colores.borde,
            })}
          >
            <Texto tamano={13} color={colores.textoSecundario}>
              Cancelar
            </Texto>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Confirmar eliminación"
            onPress={() => {
              setConfirmando(false);
              onEliminar();
            }}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
              paddingHorizontal: ESPACIADO.md,
              paddingVertical: ESPACIADO.xs,
              borderRadius: RADIOS.pill,
              backgroundColor: colores.peligro,
            })}
          >
            <Texto tamano={13} color="#FFFFFF" estilo={{ fontWeight: '600' }}>
              Eliminar
            </Texto>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${etiquetaTipo}: ${formatearReferencia(item.referencia)}`}
          onPress={onPulsar}
          onLongPress={() => setConfirmando(true)}
          onPressIn={() => animarPresion(0.98)}
          onPressOut={() => animarPresion(1)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: ESPACIADO.md,
            backgroundColor: colores.superficie,
            borderRadius: RADIOS.md,
            borderWidth: 1,
            borderColor: colores.borde,
            padding: ESPACIADO.lg,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: `${colores.acento}1A`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name={item.tipo === 'favorito' ? 'heart' : item.tipo === 'marcador' ? 'bookmark' : 'create'}
              size={18}
              color={colores.acento}
            />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.sm }}>
              <Texto fuente="serif" tamano={16} style={{ flexShrink: 1 }}>
                {formatearReferencia(item.referencia)}
              </Texto>
              {item.tipo === 'marcador' && item.etiqueta ? (
                <Texto tamano={11} color={colores.acento}>
                  {item.etiqueta}
                </Texto>
              ) : null}
            </View>
            <Texto tamano={13} color={colores.textoSecundario} numberOfLines={2}>
              {item.tipo === 'nota' ? item.texto : extracto ?? '—'}
            </Texto>
            <View style={{ flexDirection: 'row', gap: ESPACIADO.sm, marginTop: 2 }}>
              <Texto tamano={12} color={colores.textoSecundario}>
                {etiquetaTipo}
              </Texto>
              <Texto tamano={12} color={colores.textoSecundario}>
                · {formatearFecha(fecha)}
              </Texto>
            </View>
          </View>
        </Pressable>
      )}
    </Animated.View>
  );
}

export default SavedItemRow;
