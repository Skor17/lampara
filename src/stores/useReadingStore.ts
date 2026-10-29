/**
 * useReadingStore — posición de lectura PERSISTIDA + salto efímero.
 * Persiste SOLO `posicion` (partialize); `saltoPendiente` es efímero por diseño.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ReadingPosition } from '@/domain/tipos/ajustes';
import type { VerseReference } from '@/domain/tipos/biblia';
import { STORAGE_KEYS } from '@/domain/const/claves';

interface ReadingState {
  posicion: ReadingPosition | null; // PERSISTIDO
  saltoPendiente: VerseReference | null; // NO persistido (navegación efímera)
}

interface ReadingActions {
  setPosicion: (p: ReadingPosition) => void; // actualiza posicion (actualizadoEn se reescribe)
  fijarSalt: (r: VerseReference) => void; // desde Estudio/Biblioteca/Descubrir
  consumirSalt: () => void; // FeedScreen lo lee y lo limpia
  reiniciar: () => void; // posicion: null
}

export const useReadingStore = create<ReadingState & ReadingActions>()(
  persist(
    (set) => ({
      posicion: null,
      saltoPendiente: null,

      setPosicion: (p) =>
        set({
          posicion: { ...p, actualizadoEn: new Date().toISOString() },
        }),

      fijarSalt: (r) => set({ saltoPendiente: r }),

      consumirSalt: () => set({ saltoPendiente: null }),

      reiniciar: () => set({ posicion: null }),
    }),
    {
      name: STORAGE_KEYS.LECTURA,
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      partialize: (s) => ({ posicion: s.posicion }),
    },
  ),
);
