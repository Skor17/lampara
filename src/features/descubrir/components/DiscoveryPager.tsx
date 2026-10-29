import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import PagerView, { type PagerViewOnPageSelectedEvent } from 'react-native-pager-view';

import type { DiscoveryCard } from '@/domain/tipos/descubrir';
import type { VerseReference } from '@/domain/tipos/biblia';
import { DiscoveryCardView } from './DiscoveryCardView';
import { useTema } from '@/hooks/useTema';

/**
 * DiscoveryPager — pager vertical de tarjetas de Descubrir (§C.4).
 * - `indiceActual` LOCAL: el feed de Descubrir NO afecta la posición de lectura.
 * - Ventana ±1; animación nativa del pager (sin Animated sobre el scroll).
 */
export interface DiscoveryPagerProps {
  tarjetas: DiscoveryCard[];
  animaciones: boolean;
  onPulsarRef: (ref: VerseReference) => void;
}

export function DiscoveryPager({ tarjetas, animaciones, onPulsarRef }: DiscoveryPagerProps) {
  const { colores } = useTema();
  const [indiceActual, setIndiceActual] = useState(0);
  const primera = useRef(true);

  /* Al regenerar tarjetas (mismo largo o distinto), volver a la portada */
  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    setIndiceActual(0);
  }, [tarjetas]);

  const onPaginaSeleccionada = useCallback((e: PagerViewOnPageSelectedEvent) => {
    setIndiceActual(e.nativeEvent.position);
  }, []);

  const paginas = useMemo(
    () =>
      tarjetas.map((t, i) => (
        <View key={`${t.id}-${i}`} style={{ backgroundColor: colores.fondo }}>
          <DiscoveryCardView
            tarjeta={t}
            enFoco={i === indiceActual}
            animaciones={animaciones}
            onPulsarRef={onPulsarRef}
          />
        </View>
      )),
    [tarjetas, indiceActual, animaciones, colores.fondo, onPulsarRef],
  );

  if (tarjetas.length === 0) {
    return <View style={{ flex: 1, backgroundColor: colores.fondo }} />;
  }

  return (
    <PagerView
      style={{ flex: 1 }}
      orientation="vertical"
      standardStyle
      initialPage={0}
      onPageSelected={onPaginaSeleccionada}
      offscreenPageLimit={2}
    >
      {paginas}
    </PagerView>
  );
}

export default DiscoveryPager;
