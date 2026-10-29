/**
 * useLibraryStore — SavedItem unificada (favoritos / marcadores / notas). PERSISTIDO (todo).
 *
 * Invariantes:
 * - 1 favorito y 1 marcador máximo por versículo (toggle);
 * - N notas por versículo (id = "nota_<ts>").
 *
 * Rendimiento: en componentes, subscribir con selectores por campo, nunca el store entero.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SavedItem } from '@/domain/tipos/biblioteca';
import type { VerseReference } from '@/domain/tipos/biblia';
import { STORAGE_KEYS } from '@/domain/const/claves';
import { claveDeVersiculo } from '@/lib/claves';
import { crearIdNota } from '@/lib/ids';

type Nota = Extract<SavedItem, { tipo: 'nota' }>;

interface LibraryState {
  favoritos: Record<string, SavedItem>; // key = clave canónica
  marcadores: Record<string, SavedItem>; // key = clave canónica
  notas: Record<string, SavedItem>; // key = id "nota_<ts>"
}

interface LibraryActions {
  alternarFavorito: (r: VerseReference) => void;
  alternarMarcador: (r: VerseReference, etiqueta?: string) => void;
  agregarNota: (r: VerseReference, texto: string) => void;
  actualizarNota: (id: string, texto: string) => void;
  eliminarNota: (id: string) => void;
  eliminarFavorito: (clave: string) => void;
  eliminarMarcador: (clave: string) => void;
  // selectores (funciones puras sobre get())
  estaFavoritado: (r: VerseReference) => boolean;
  estaMarcado: (r: VerseReference) => boolean;
  notasDe: (r: VerseReference) => Nota[];
  conteoNotas: (r: VerseReference) => number;
}

export const useLibraryStore = create<LibraryState & LibraryActions>()(
  persist(
    (set, get) => ({
      favoritos: {},
      marcadores: {},
      notas: {},

      alternarFavorito: (r) => {
        const clave = claveDeVersiculo(r);
        set((s) => {
          if (s.favoritos[clave]) {
            const { [clave]: _quitar, ...resto } = s.favoritos;
            return { favoritos: resto };
          }
          const item: SavedItem = {
            id: clave,
            tipo: 'favorito',
            referencia: { ...r },
            agregadoEn: new Date().toISOString(),
          };
          return { favoritos: { ...s.favoritos, [clave]: item } };
        });
      },

      alternarMarcador: (r, etiqueta) => {
        const clave = claveDeVersiculo(r);
        set((s) => {
          if (s.marcadores[clave]) {
            const { [clave]: _quitar, ...resto } = s.marcadores;
            return { marcadores: resto };
          }
          const item: SavedItem = {
            id: clave,
            tipo: 'marcador',
            referencia: { ...r },
            ...(etiqueta ? { etiqueta } : {}),
            agregadoEn: new Date().toISOString(),
          };
          return { marcadores: { ...s.marcadores, [clave]: item } };
        });
      },

      agregarNota: (r, texto) => {
        const limpio = texto.trim();
        if (!limpio) return;
        const id = crearIdNota();
        const ahora = new Date().toISOString();
        const nota: Nota = {
          id,
          tipo: 'nota',
          referencia: { ...r },
          texto: limpio.slice(0, 5000),
          creadoEn: ahora,
          actualizadoEn: ahora,
        };
        set((s) => ({ notas: { ...s.notas, [id]: nota } }));
      },

      actualizarNota: (id, texto) => {
        const limpio = texto.trim();
        if (!limpio) return;
        set((s) => {
          const nota = s.notas[id];
          if (!nota || nota.tipo !== 'nota') return s;
          return {
            notas: {
              ...s.notas,
              [id]: { ...nota, texto: limpio.slice(0, 5000), actualizadoEn: new Date().toISOString() },
            },
          };
        });
      },

      eliminarNota: (id) => {
        set((s) => {
          const { [id]: _quitar, ...resto } = s.notas;
          return { notas: resto };
        });
      },

      eliminarFavorito: (clave) => {
        set((s) => {
          const { [clave]: _quitar, ...resto } = s.favoritos;
          return { favoritos: resto };
        });
      },

      eliminarMarcador: (clave) => {
        set((s) => {
          const { [clave]: _quitar, ...resto } = s.marcadores;
          return { marcadores: resto };
        });
      },

      estaFavoritado: (r) => !!get().favoritos[claveDeVersiculo(r)],

      estaMarcado: (r) => !!get().marcadores[claveDeVersiculo(r)],

      notasDe: (r) => {
        const clave = claveDeVersiculo(r);
        return Object.values(get().notas).filter((n) => {
          return n.tipo === 'nota' && claveDeVersiculo(n.referencia) === clave;
        });
      },

      conteoNotas: (r) => get().notasDe(r).length,
    }),
    {
      name: STORAGE_KEYS.BIBLIOTECA,
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      partialize: (s) => ({
        favoritos: s.favoritos,
        marcadores: s.marcadores,
        notas: s.notas,
      }),
    },
  ),
);
