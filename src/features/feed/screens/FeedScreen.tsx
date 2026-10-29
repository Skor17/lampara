/**
 * FeedScreen — pestaña "Leer" (F1).
 *
 * - Pager vertical a pantalla completa (react-native-pager-view).
 * - Guardado automático de posición: cada cambio de página escribe
 *   useReadingStore.posicion (persistido) → matar y reabrir restaura.
 * - Consumo del salto pendiente (fijarSalt de Estudio/Biblioteca/Descubrir).
 * - Modales: StudySheet (estudio), CardComposer (compartir), NotaEditor (notas).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import type { Verse, VerseReference } from '@/domain/tipos/biblia';
import { useFeed, posicionDeItem } from '../hooks/useFeed';
import { useReadingStore } from '@/stores/useReadingStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useFeedStore } from '@/stores/useFeedStore';
import { useTema } from '@/hooks/useTema';
import { Cargando } from '@/components/ui/Cargando';
import { Texto } from '@/components/ui/Texto';
import { BibleFeedPager } from '../components/BibleFeedPager';
import { StudySheet } from '@/features/estudio/components/StudySheet';
import { CardComposer } from '@/features/composer/components/CardComposer';
import { NotaEditor } from '@/features/biblioteca/components/NotaEditor';

export function FeedScreen() {
  const { cola, indiceActual, cargando, versionActiva, modoLectura, alCambiarPagina } = useFeed();
  const tamanoTexto = useSettingsStore((s) => s.preferencias.tamanoTexto);
  const animaciones = useSettingsStore((s) => s.preferencias.animaciones);
  const { colores } = useTema();

  const setPosicion = useReadingStore((s) => s.setPosicion);

  // Modales
  const [estudioAbierto, setEstudioAbierto] = useState<VerseReference | null>(null);
  const [compartiendo, setCompartiendo] = useState<Verse | null>(null);
  const [notasAbiertas, setNotasAbiertas] = useState<VerseReference | null>(null);

  /* --- guardado automático de posición (F1) --- */
  useEffect(() => {
    const item = cola[indiceActual];
    if (!item) return;
    setPosicion(posicionDeItem(item, modoLectura));
  }, [indiceActual, cola, modoLectura, setPosicion]);

  /* --- persistir también al perder el foco de la pestaña --- */
  useFocusEffect(
    useCallback(() => {
      const { indiceActual: i, cola: c } = useFeedStore.getState();
      const item = c[i];
      if (item) {
        useReadingStore
          .getState()
          .setPosicion(posicionDeItem(item, useSettingsStore.getState().preferencias.modoLectura));
      }
    }, []),
  );

  const onPaginaSeleccionada = useCallback((i: number) => alCambiarPagina(i), [alCambiarPagina]);
  const onEstudio = useCallback((ref: VerseReference) => setEstudioAbierto(ref), []);
  const onCompartir = useCallback((verso: Verse) => setCompartiendo(verso), []);
  const onAlternarFavorito = useCallback(
    (ref: VerseReference) => useLibraryStore.getState().alternarFavorito(ref),
    [],
  );
  const onAlternarMarcador = useCallback(
    (ref: VerseReference) => useLibraryStore.getState().alternarMarcador(ref),
    [],
  );
  const onAbrirNotas = useCallback((ref: VerseReference) => setNotasAbiertas(ref), []);

  const onGuardarNota = useCallback(
    (texto: string) => {
      if (notasAbiertas) {
        useLibraryStore.getState().agregarNota(notasAbiertas, texto);
      }
      setNotasAbiertas(null);
    },
    [notasAbiertas],
  );

  /* F2: los relacionados navegan → cerrar sheet + fijar salto del feed */
  const onNavegarA = useCallback((ref: VerseReference) => {
    setEstudioAbierto(null);
    useReadingStore.getState().fijarSalt(ref);
  }, []);

  const vacio = useMemo(() => !cargando && cola.length === 0, [cargando, cola.length]);

  if (cargando && cola.length === 0) {
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.fondo }}
      >
        <Cargando texto="Preparando tu lectura…" />
      </View>
    );
  }

  if (vacio) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colores.fondo,
          padding: 32,
        }}
      >
        <Texto fuente="serif" tamano={22} textAlign="center">
          No hay versículos disponibles en esta versión.
        </Texto>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colores.fondo }}>
      {/* key: al reconstruir la cola (salto), el pager remonta en la página inicial correcta */}
      <BibleFeedPager
        key={cola[0]?.id ?? 'cola-vacia'}
        paginas={cola}
        paginaInicial={indiceActual}
        tamanoTexto={tamanoTexto}
        animaciones={animaciones}
        onPaginaSeleccionada={onPaginaSeleccionada}
        onEstudio={onEstudio}
        onCompartir={onCompartir}
        onAlternarFavorito={onAlternarFavorito}
        onAlternarMarcador={onAlternarMarcador}
        onAbrirNotas={onAbrirNotas}
      />

      {/* F2: hoja de estudio */}
      <StudySheet
        referencia={estudioAbierto}
        versionActiva={versionActiva}
        onCerrar={() => setEstudioAbierto(null)}
        onNavegarA={onNavegarA}
      />

      {/* F4b: composer de tarjetas para compartir */}
      <CardComposer verso={compartiendo} onCerrar={() => setCompartiendo(null)} />

      {/* F4a: editor de notas (añadir nota desde el rail) */}
      <NotaEditor
        referencia={notasAbiertas}
        onGuardar={onGuardarNota}
        onCancelar={() => setNotasAbiertas(null)}
      />
    </View>
  );
}

export default FeedScreen;
