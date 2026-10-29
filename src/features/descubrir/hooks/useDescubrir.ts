/**
 * useDescubrir — hook de la pestaña Descubrir (F3).
 * - Primera carga: 6 tarjetas (evitando duplicados recientes).
 * - «Descubrir más»: regenera 6 tarjetas SIN repetir las ya vistas
 *   (si el dataset se agota, el repository recicla barajando el conjunto completo).
 * - «Ver versículo»: fija el salto y navega a "/".
 */
import { useCallback, useEffect } from 'react';
import { useRouter } from 'expo-router';

import type { VerseReference } from '@/domain/tipos/biblia';
import { useFeedStore } from '@/stores/useFeedStore';
import { useReadingStore } from '@/stores/useReadingStore';

export function useDescubrir() {
  const router = useRouter();
  const descubriendo = useFeedStore((s) => s.descubriendo);
  const descubriendoVistas = useFeedStore((s) => s.descubriendoVistas);
  const regenerarDescubrir = useFeedStore((s) => s.regenerarDescubrir);

  /* Carga inicial */
  useEffect(() => {
    if (descubriendo.length === 0) {
      void regenerarDescubrir(6);
    }
  }, [descubriendo.length, regenerarDescubrir]);

  const descubrirMas = useCallback(() => {
    void regenerarDescubrir(6);
  }, [regenerarDescubrir]);

  const verVersiculo = useCallback(
    (ref: VerseReference) => {
      useReadingStore.getState().fijarSalt(ref);
      router.push('/');
    },
    [router],
  );

  return {
    tarjetas: descubriendo,
    idsVistas: descubriendoVistas,
    descubrirMas,
    verVersiculo,
  };
}
