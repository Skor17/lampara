/**
 * useFeed — hook de la cola del feed principal.
 *
 * Flujo (§C.2):
 * - consume useFeedStore + BibleRepository.getSecuenciaFeed (vía store);
 * - al montar: reconstruye la cola desde el salto pendiente (si existe) o desde
 *   useReadingStore.posicion persistida;
 * - cambia de versión/modo de lectura → reconstruye desde la posición actual;
 * - `alCambiarPagina` fija el índice y dispara pre-carga de ventana.
 *
 * `posicionDeItem` convierte un FeedItem en ReadingPosition (la persiste FeedScreen).
 */
import { useCallback, useEffect, useRef } from 'react';

import type { FeedItem } from '@/domain/tipos/feed';
import type { ReadingPosition } from '@/domain/tipos/ajustes';
import type { VerseReference } from '@/domain/tipos/biblia';
import { useFeedStore } from '@/stores/useFeedStore';
import { useReadingStore } from '@/stores/useReadingStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { getRepository } from '@/data/repository';
import { VERSION_EMBEBIDA } from '@/domain/const/versiones';

export function referenciaDeItem(item: FeedItem): VerseReference {
  if (item.tipo === 'verso') {
    return { libroId: item.verso.libroId, capitulo: item.verso.capitulo, versiculo: item.verso.versiculo };
  }
  return item.referencia;
}

export function posicionDeItem(item: FeedItem, modo: ReadingPosition['modo']): ReadingPosition {
  const ref = referenciaDeItem(item);
  const versionId = item.tipo === 'verso' ? item.verso.versionId : item.versionId;
  return {
    libroId: ref.libroId,
    capitulo: ref.capitulo,
    versiculo: ref.versiculo ?? ref.rangoVersiculos?.[0] ?? 1,
    versionId,
    modo,
    actualizadoEn: new Date().toISOString(),
  };
}

export function useFeed() {
  const versionActiva = useSettingsStore((s) => s.preferencias.versionActiva);
  const modoLectura = useSettingsStore((s) => s.preferencias.modoLectura);

  const cola = useFeedStore((s) => s.cola);
  const indiceActual = useFeedStore((s) => s.indiceActual);
  const cargando = useFeedStore((s) => s.cargando);
  const construirCola = useFeedStore((s) => s.construirCola);
  const asegurarVentana = useFeedStore((s) => s.asegurarVentana);
  const fijarIndice = useFeedStore((s) => s.fijarIndice);

  const saltoPendiente = useReadingStore((s) => s.saltoPendiente);
  const consumirSalt = useReadingStore((s) => s.consumirSalt);

  const versionSegura = versionActiva && versionActiva === VERSION_EMBEBIDA ? versionActiva : VERSION_EMBEBIDA;

  /* --- montaje: salto pendiente > posición persistida > inicio --- */
  const montaje = useRef(false);
  useEffect(() => {
    if (montaje.current) return;
    montaje.current = true;
    const estado = useReadingStore.getState();
    if (estado.saltoPendiente) {
      const salto = estado.saltoPendiente;
      estado.consumirSalt();
      void construirCola(versionSegura, modoLectura, salto);
    } else {
      void construirCola(versionSegura, modoLectura, estado.posicion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --- cambio en caliente: salto desde Estudio/Biblioteca/Descubrir ---
   * Si el destino no está en el dataset de muestra (p. ej. un versículo
   * relacionado de otra carta), NO se reconstruye la cola: la app no rompe
   * y el feed se queda donde estaba. */
  useEffect(() => {
    if (!saltoPendiente) return;
    const salto = saltoPendiente;
    consumirSalt();
    void (async () => {
      try {
        await getRepository().getVersiculo(versionSegura, salto);
      } catch {
        return; // fuera del dataset: no navega
      }
      await construirCola(versionSegura, modoLectura, salto);
    })();
  }, [saltoPendiente, consumirSalt, construirCola, versionSegura, modoLectura]);

  /* --- cambio de versión / modo de lectura en Ajustes --- */
  const primeraConfig = useRef(true);
  useEffect(() => {
    if (primeraConfig.current) {
      primeraConfig.current = false;
      return;
    }
    void construirCola(versionSegura, modoLectura, useReadingStore.getState().posicion);
  }, [versionSegura, modoLectura, construirCola]);

  const alCambiarPagina = useCallback(
    (i: number) => {
      fijarIndice(i);
      void asegurarVentana(i);
    },
    [fijarIndice, asegurarVentana],
  );

  return {
    cola,
    indiceActual,
    cargando,
    versionActiva: versionSegura,
    modoLectura,
    alCambiarPagina,
  };
}
