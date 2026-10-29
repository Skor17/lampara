/**
 * useSettingsStore — preferencias del usuario (PERSISTIDO, todo).
 * Defaults: tamanoTexto 20, versionActiva rvr1960, temaOscuro false, modoLectura 'verso', animaciones true.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Preferences, ModoLectura } from '@/domain/tipos/ajustes';
import { STORAGE_KEYS } from '@/domain/const/claves';
import { VERSION_EMBEBIDA } from '@/domain/const/versiones';

const TAMANO_MIN = 16;
const TAMANO_MAX = 28;

function clampTamano(n: number): number {
  return Math.min(TAMANO_MAX, Math.max(TAMANO_MIN, n));
}

const PREFERENCIAS_INICIALES: Preferences = {
  tamanoTexto: 20,
  versionActiva: VERSION_EMBEBIDA,
  temaOscuro: false,
  modoLectura: 'verso',
  animaciones: true,
};

interface SettingsState {
  preferencias: Preferences;
}

interface SettingsActions {
  setTamanoTexto: (n: number) => void;
  setVersionActiva: (id: string) => void;
  alternarTema: () => void;
  setModoLectura: (m: ModoLectura) => void;
  alternarAnimaciones: () => void;
}

export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    (set) => ({
      preferencias: PREFERENCIAS_INICIALES,

      setTamanoTexto: (n) =>
        set((s) => ({
          preferencias: { ...s.preferencias, tamanoTexto: clampTamano(n) },
        })),

      // Regla: solo versiones con descargada === true (valida en useVersionsStore en la UI).
      setVersionActiva: (id) =>
        set((s) => ({
          preferencias: { ...s.preferencias, versionActiva: id },
        })),

      alternarTema: () =>
        set((s) => ({
          preferencias: { ...s.preferencias, temaOscuro: !s.preferencias.temaOscuro },
        })),

      setModoLectura: (m) =>
        set((s) => ({
          preferencias: { ...s.preferencias, modoLectura: m },
        })),

      alternarAnimaciones: () =>
        set((s) => ({
          preferencias: { ...s.preferencias, animaciones: !s.preferencias.animaciones },
        })),
    }),
    {
      name: STORAGE_KEYS.AJUSTES,
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      partialize: (s) => ({ preferencias: s.preferencias }),
    },
  ),
);
