import React, { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import PagerView, { type PagerViewOnPageSelectedEvent } from 'react-native-pager-view';

import type { FeedItem } from '@/domain/tipos/feed';
import type { Verse, VerseReference } from '@/domain/tipos/biblia';
import { VERSIONES_META } from '@/domain/const/versiones';
import { claveDeVersiculo } from '@/lib/claves';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useTema } from '@/hooks/useTema';
import { VerseCard } from './VerseCard';
import { ParrafoCard } from './ParrafoCard';

/**
 * BibleFeedPager — pager vertical react-native-pager-view (§C.2, H3).
 *
 * Rendimiento:
 * - orientación vertical + standardStyle (animación nativa del swipe);
 * - offscreenPageLimit=2 → ventana de render ±1;
 * - páginas con React.memo; handlers con useCallback;
 * - estados de biblioteca por selector de records (NO el store entero).
 *
 * Controlado por el padre (FeedScreen): sin estado propio.
 */
export interface BibleFeedPagerProps {
  paginas: FeedItem[];
  paginaInicial: number;
  tamanoTexto: number;
  animaciones: boolean;
  onPaginaSeleccionada: (i: number) => void;
  onEstudio: (ref: VerseReference) => void;
  onCompartir: (verso: Verse) => void;
  onAlternarFavorito: (ref: VerseReference) => void;
  onAlternarMarcador: (ref: VerseReference) => void;
  onAbrirNotas: (ref: VerseReference) => void;
}

export const BibleFeedPager = React.memo(function BibleFeedPager({
  paginas,
  paginaInicial,
  tamanoTexto,
  animaciones,
  onPaginaSeleccionada,
  onEstudio,
  onCompartir,
  onAlternarFavorito,
  onAlternarMarcador,
  onAbrirNotas,
}: BibleFeedPagerProps) {
  const { colores } = useTema();

  // Records de biblioteca: cambian de referencia solo al modificar la colección.
  const favoritos = useLibraryStore((s) => s.favoritos);
  const marcadores = useLibraryStore((s) => s.marcadores);
  const notas = useLibraryStore((s) => s.notas);

  const onPaginaSeleccionadaNative = useCallback(
    (e: PagerViewOnPageSelectedEvent) => {
      onPaginaSeleccionada(e.nativeEvent.position);
    },
    [onPaginaSeleccionada],
  );

  const paginasRender = useMemo(
    () =>
      paginas.map((item, i) => {
        const enFoco = i === paginaInicial;
        const clave = claveItem(item);
        const esFavorito = favoritos[clave] !== undefined;
        const esMarcador = marcadores[clave] !== undefined;
        const conteoNotas = Object.values(notas).filter(
          (n) => n.tipo === 'nota' && claveDeVersiculo(n.referencia) === clave,
        ).length;

        if (item.tipo === 'verso') {
          const versoRef: VerseReference = {
            libroId: item.verso.libroId,
            capitulo: item.verso.capitulo,
            versiculo: item.verso.versiculo,
          };
          return (
            <View key={item.id} style={{ backgroundColor: colores.fondo }}>
              <VerseCard
                verso={item.verso}
                enFoco={enFoco}
                tamanoTexto={tamanoTexto}
                animaciones={animaciones}
                esFavorito={esFavorito}
                esMarcador={esMarcador}
                conteoNotas={conteoNotas}
                onEstudio={() => onEstudio(versoRef)}
                onFavoritar={() => onAlternarFavorito(versoRef)}
                onMarcar={() => onAlternarMarcador(versoRef)}
                onNotas={() => onAbrirNotas(versoRef)}
                onCompartir={() => onCompartir(item.verso)}
              />
            </View>
          );
        }

        const versionAbrev =
          VERSIONES_META.find((v) => v.id === item.versionId)?.abreviatura ?? item.versionId;
        return (
          <View key={item.id} style={{ backgroundColor: colores.fondo }}>
            <ParrafoCard
              referencia={item.referencia}
              versiculos={item.versiculos}
              versionAbrev={versionAbrev}
              enFoco={enFoco}
              tamanoTexto={tamanoTexto}
              animaciones={animaciones}
              esFavorito={esFavorito}
              esMarcador={esMarcador}
              conteoNotas={conteoNotas}
              onEstudio={() => onEstudio(item.referencia)}
              onFavoritar={() => onAlternarFavorito(item.referencia)}
              onMarcar={() => onAlternarMarcador(item.referencia)}
              onNotas={() => onAbrirNotas(item.referencia)}
              onCompartir={() => onCompartir(item.versiculos[0])}
            />
          </View>
        );
      }),
    [
      paginas,
      paginaInicial,
      tamanoTexto,
      animaciones,
      colores.fondo,
      favoritos,
      marcadores,
      notas,
      onEstudio,
      onCompartir,
      onAlternarFavorito,
      onAlternarMarcador,
      onAbrirNotas,
    ],
  );

  return (
    <PagerView
      style={{ flex: 1 }}
      orientation="vertical"
      standardStyle
      initialPage={Math.min(paginaInicial, Math.max(0, paginas.length - 1))}
      onPageSelected={onPaginaSeleccionadaNative}
      offscreenPageLimit={2}
    >
      {paginasRender}
    </PagerView>
  );
});

function claveItem(item: FeedItem): string {
  if (item.tipo === 'verso') {
    return `${item.verso.libroId}_${item.verso.capitulo}_${item.verso.versiculo}`;
  }
  const r = item.referencia;
  const v = r.versiculo ?? r.rangoVersiculos?.[0] ?? 0;
  return `${r.libroId}_${r.capitulo}_${v}`;
}

export default BibleFeedPager;
