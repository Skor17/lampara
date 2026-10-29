/**
 * DiscoverScreen — pestaña «Descubrir» (F3).
 * - Pager vertical de tarjetas de los 4 tipos.
 * - CTA fijo inferior «Descubrir más» (ghost, acento) → 6 tarjetas nuevas sin repetir.
 * - «Ver versículo →» navega al feed en el versículo referenciado.
 */
import React from 'react';
import { Pressable, View } from 'react-native';

import { useDescubrir } from '../hooks/useDescubrir';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useTema } from '@/hooks/useTema';
import { DiscoveryPager } from '../components/DiscoveryPager';
import { Texto } from '@/components/ui/Texto';
import { ESPACIADO, RADIOS } from '@/theme/tokens';

export function DiscoverScreen() {
  const { tarjetas, idsVistas, descubrirMas, verVersiculo } = useDescubrir();
  const animaciones = useSettingsStore((s) => s.preferencias.animaciones);
  const { colores } = useTema();

  return (
    <View style={{ flex: 1, backgroundColor: colores.fondo }}>
      {/* key: al regenerar (nuevas tarjetas), el pager remonta en la portada */}
      <DiscoveryPager
        key={idsVistas.slice(-24).join(',')}
        tarjetas={tarjetas}
        animaciones={animaciones}
        onPulsarRef={verVersiculo}
      />

      {/* CTA fijo: Descubrir más */}
      <View style={{ position: 'absolute', bottom: ESPACIADO.xl, left: 0, right: 0, alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Descubrir más"
          onPress={descubrirMas}
          style={({ pressed }) => ({
            opacity: pressed ? 0.75 : 1,
            borderWidth: 1,
            borderColor: colores.acento,
            borderRadius: RADIOS.pill,
            paddingVertical: ESPACIADO.md,
            paddingHorizontal: ESPACIADO.xl,
            backgroundColor: `${colores.fondo}E6`,
          })}
        >
          <Texto tamano={15} color={colores.acento} estilo={{ fontWeight: '600' }}>
            Descubrir más
          </Texto>
        </Pressable>
      </View>
    </View>
  );
}

export default DiscoverScreen;
