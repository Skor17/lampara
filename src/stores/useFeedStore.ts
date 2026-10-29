/**
 * useFeedStore — cola del feed (NO persistido).
 *
 * - La cola se reconstruye desde useReadingStore.posicion + getRepository().
 * - Tamaño de bloque: getSecuenciaFeed(limite: 25) por llamada.
 * - asegurarVentana pre-carga bloques cuando el índice se acerca a los bordes (≤ 3).
 * - `descubriendo` es el feed de Descubrir (separado del de lectura).
 */
import { create } from 'zustand';

import type { FeedItem } from '@/domain/tipos/feed';
import type { VerseReference } from '@/domain/tipos/biblia';
import type { DiscoveryCard } from '@/domain/tipos/descubrir';
import type { ModoLectura, ReadingPosition } from '@/domain/tipos/ajustes';
import { getRepository } from '@/data/repository';

const TAMANO_BLOQUE = 25;
const BORDE_PRECARGA = 3;
const LIMITE_DESCUBRIR = 6;

interface FeedState {
  cola: FeedItem[]; // cola del feed principal (ventana cargada)
  indiceActual: number; // página activa
  cargando: boolean;
  descubriendo: DiscoveryCard[]; // feed de Descubrir
  descubriendoVistas: string[]; // ids ya mostrados (para evitarId en regeneración)
}

interface FeedActions {
  /**
   * `desde`: posición persistida (ReadingPosition) o referencia cruda
   * (VerseReference, p. ej. un salto pendiente). null → inicio.
   */
  construirCola: (
    versionId: string,
    modo: ModoLectura,
    desde: ReadingPosition | VerseReference | null,
  ) => Promise<void>;
  asegurarVentana: (indice: number) => Promise<void>; // pre-carga bloques alrededor de indice
  fijarIndice: (i: number) => void;
  regenerarDescubrir: (limite?: number) => Promise<void>;
}

export const useFeedStore = create<FeedState & FeedActions>()((set, get) => ({
  cola: [],
  indiceActual: 0,
  cargando: false,
  descubriendo: [],
  descubriendoVistas: [],

  construirCola: async (versionId, modo, desde) => {
    set({ cargando: true });
    try {
      const repo = getRepository();
      const bloqueInicial = await repo.getSecuenciaFeed(versionId, modo, desde, TAMANO_BLOQUE);
      let indiceInicial = 0;
      if (desde) {
        // El bloque empieza EN la posición (getSecuenciaFeed la usa como offset).
        indiceInicial = 0;
      }
      set({ cola: bloqueInicial, indiceActual: indiceInicial, cargando: false });
    } catch {
      set({ cola: [], indiceActual: 0, cargando: false });
    }
  },

  /**
   * Pre-carga el bloque Siguiente cuando el índice se acerca al final (≤ BORDE_PRECARGA).
   * El dataset es pequeño (41 versículos), por lo que en la práctica una sola llamada
   * cubre todo; la lógica es la correcta para datasets grandes.
   */
  asegurarVentana: async (indice) => {
    const { cola, cargando } = get();
    if (cargando || cola.length === 0) return;
    const alBorde = indice >= cola.length - BORDE_PRECARGA;
    if (!alBorde) return;

    const ultimo = cola[cola.length - 1];
    set({ cargando: true });
    try {
      const repo = getRepository();
      const versionId =
        ultimo.tipo === 'verso' ? ultimo.verso.versionId : ultimo.versionId;
      const modo: ModoLectura = ultimo.tipo === 'parrafo' ? 'parrafo' : 'verso';
      const ref =
        ultimo.tipo === 'verso'
          ? {
              libroId: ultimo.verso.libroId,
              capitulo: ultimo.verso.capitulo,
              versiculo: ultimo.verso.versiculo,
            }
          : ultimo.referencia;
      const siguiente = await repo.getSecuenciaFeed(versionId, modo, ref, TAMANO_BLOQUE);
      if (siguiente.length > 0) {
        set((s) => ({ cola: [...s.cola, ...siguiente], cargando: false }));
      } else {
        set({ cargando: false });
      }
    } catch {
      set({ cargando: false });
    }
  },

  fijarIndice: (i) => set({ indiceActual: i }),

  regenerarDescubrir: async (limite = LIMITE_DESCUBRIR) => {
    const { descubriendoVistas } = get();
    const repo = getRepository();
    try {
      const nuevas = await repo.getTarjetasDescubrir(limite, descubriendoVistas);
      const vistas = new Set(descubriendoVistas);
      for (const c of nuevas) vistas.add(c.id);
      set({
        descubriendo: nuevas,
        descubriendoVistas: [...vistas].slice(-24),
      });
    } catch {
      // Sin contenido: mantener lo que haya (nunca rompe la pantalla).
    }
  },
}));
