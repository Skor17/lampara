/**
 * useVersionsStore — estado de descarga de versiones.
 * - Metadatos (nombre, esPublico…) viven SIEMPRE en VERSIONES_META.
 * - El store solo guarda el estado de descarga (id + descargada + checksum).
 * - Persiste `versiones` (reducido) NO `inicializado`.
 *
 * Prototipo: descargarVersion(NVT/NVI) → { ok: false, motivo: 'no-disponible' }.
 * Pipeline real: sección E.5 (FileSystem + checksum, post-prototipo).
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { BibleVersion, ResultDescarga } from '@/domain/tipos/versiones';
import { VERSIONES_META } from '@/domain/const/versiones';
import { STORAGE_KEYS } from '@/domain/const/claves';

interface VersionsState {
  versiones: Record<string, BibleVersion>; // PERSISTIDO (solo id + descargada + checksum)
  inicializado: boolean; // NO persistido
}

interface VersionsActions {
  inicializar: () => Promise<void>; // fusiona VERSIONES_META con estado persistido
  descargarVersion: (id: string) => Promise<ResultDescarga>;
  marcarDescargada: (id: string) => void;
}

export const useVersionsStore = create<VersionsState & VersionsActions>()(
  persist(
    (set, get) => ({
      versiones: {},
      inicializado: false,

      inicializar: async () => {
        const previos = get().versiones;
        const fusionado: Record<string, BibleVersion> = {};
        for (const meta of VERSIONES_META) {
          const previo = previos[meta.id];
          fusionado[meta.id] = {
            ...meta,
            descargada: previo?.descargada ?? meta.descargada,
            checksumSHA256: previo?.checksumSHA256 ?? meta.checksumSHA256,
          };
        }
        set({ versiones: fusionado, inicializado: true });
      },

      /**
       * Prototipo (modo avión, cero red):
       * - versión no disponible en app → { ok: false, motivo: 'no-disponible' }
       * - versión ya descargada → { ok: true }
       * El pipeline real (E.5) usa FileSystem + expo-crypto; se sustituye aquí.
       */
      descargarVersion: async (id) => {
        const version = get().versiones[id];
        if (!version) {
          return { ok: false, motivo: 'error-generico' };
        }
        if (!version.disponibleEnApp) {
          return { ok: false, motivo: 'no-disponible' };
        }
        if (version.descargada) {
          return { ok: true };
        }
        // RVR1960 es embebida: en el prototipo ya está "descargada" por defecto.
        get().marcarDescargada(id);
        return { ok: true };
      },

      marcarDescargada: (id) => {
        set((s) => {
          const v = s.versiones[id];
          if (!v) return s;
          return { versiones: { ...s.versiones, [id]: { ...v, descargada: true } } };
        });
      },
    }),
    {
      name: STORAGE_KEYS.VERSIONES,
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      partialize: (s) => ({
        versiones: Object.fromEntries(
          Object.entries(s.versiones).map(([id, v]) => [
            id,
            { ...v, descargada: v.descargada, checksumSHA256: v.checksumSHA256 },
          ]),
        ),
      }),
    },
  ),
);
