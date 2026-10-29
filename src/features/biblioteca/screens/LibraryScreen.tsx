/**
 * LibraryScreen — pestaña «Biblioteca» (F4a).
 *
 * Tres secciones segmentadas (defecto 'favoritos'):
 * - favoritos · notas · marcadores
 *
 * - Un solo store (useLibraryStore, SavedItem unificada).
 * - Orden: agregadoEn / actualizadoEn descendente.
 * - Tocar un elemento → fijarSalt + navegar al feed en ese versículo.
 * - Pulgar largo (en SavedItemRow) → confirmación inline → borrado instantáneo y persistido.
 * - Nota: tocar una NOTA abre el editor para modificarla.
 */
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';

import type { SavedItem } from '@/domain/tipos/biblioteca';
import { claveDeVersiculo } from '@/lib/claves';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { getRepository } from '@/data/repository';
import { useReadingStore } from '@/stores/useReadingStore';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { SavedItemRow } from '../components/SavedItemRow';
import { NotaEditor } from '../components/NotaEditor';
import { ESPACIADO, RADIOS } from '@/theme/tokens';

type Seccion = 'favoritos' | 'notas' | 'marcadores';

const SECCIONES: Array<{ id: Seccion; nombre: string }> = [
  { id: 'favoritos', nombre: 'Favoritos' },
  { id: 'notas', nombre: 'Notas' },
  { id: 'marcadores', nombre: 'Marcadores' },
];

export function LibraryScreen() {
  const router = useRouter();
  const { colores } = useTema();

  const favoritos = useLibraryStore((s) => s.favoritos);
  const marcadores = useLibraryStore((s) => s.marcadores);
  const notas = useLibraryStore((s) => s.notas);
  const eliminarFavorito = useLibraryStore((s) => s.eliminarFavorito);
  const eliminarMarcador = useLibraryStore((s) => s.eliminarMarcador);
  const eliminarNota = useLibraryStore((s) => s.eliminarNota);
  const actualizarNota = useLibraryStore((s) => s.actualizarNota);

  const [seccion, setSeccion] = useState<Seccion>('favoritos');
  const [editandoNota, setEditandoNota] = useState<SavedItem | null>(null);

  /* Extractos: texto del versículo si está en el dataset (carga una sola vez por seccion). */
  const [extractos, setExtractos] = useState<Record<string, string>>({});

  const items: SavedItem[] = useMemo(() => {
    const fuente =
      seccion === 'favoritos' ? favoritos : seccion === 'marcadores' ? marcadores : notas;
    return Object.values(fuente);
  }, [seccion, favoritos, marcadores, notas]);

  const ordenados: SavedItem[] = useMemo(() => {
    const fecha = (i: SavedItem) => (i.tipo === 'nota' ? i.actualizadoEn : i.agregadoEn);
    return [...items].sort((a, b) => fecha(b).localeCompare(fecha(a)));
  }, [items]);

  /* Prefetch de extractos para favoritos/marcadores (dataset embebido, sin red). */
  React.useEffect(() => {
    if (seccion === 'notas') return;
    let activo = true;
    void (async () => {
      const mapa: Record<string, string> = {};
      for (const item of ordenados) {
        const clave = claveDeVersiculo(item.referencia);
        if (mapa[clave]) continue;
        try {
          const verso = await getRepository().getVersiculo('rvr1960', item.referencia);
          mapa[clave] = verso.texto;
        } catch {
          mapa[clave] = '';
        }
      }
      if (activo) setExtractos((prev) => ({ ...prev, ...mapa }));
    })();
    return () => {
      activo = false;
    };
  }, [seccion, ordenados]);

  const onPulsar = (item: SavedItem) => {
    if (item.tipo === 'nota') {
      setEditandoNota(item);
      return;
    }
    useReadingStore.getState().fijarSalt(item.referencia);
    router.push('/');
  };

  const onEliminar = (item: SavedItem) => {
    if (item.tipo === 'favorito') {
      eliminarFavorito(item.id);
    } else if (item.tipo === 'marcador') {
      eliminarMarcador(item.id);
    } else {
      eliminarNota(item.id);
    }
  };

  const onGuardarNota = (texto: string) => {
    if (editandoNota && editandoNota.tipo === 'nota') {
      actualizarNota(editandoNota.id, texto);
    }
    setEditandoNota(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colores.fondo }}>
      {/* Cabecera */}
      <View style={{ paddingHorizontal: ESPACIADO.lg, paddingTop: ESPACIADO.xl, gap: ESPACIADO.md }}>
        <Texto fuente="serifBold" tamano={26}>
          Biblioteca
        </Texto>

        {/* Segmentado */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: colores.superficie,
            borderRadius: RADIOS.pill,
            borderWidth: 1,
            borderColor: colores.borde,
            padding: 3,
          }}
        >
          {SECCIONES.map((s) => {
            const activa = seccion === s.id;
            return (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                accessibilityLabel={s.nombre}
                onPress={() => setSeccion(s.id)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.75 : 1,
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: ESPACIADO.sm,
                  borderRadius: RADIOS.pill,
                  backgroundColor: activa ? colores.acento : 'transparent',
                })}
              >
                <Texto
                  tamano={13}
                  color={activa ? '#FFFFFF' : colores.textoSecundario}
                  estilo={{ fontWeight: activa ? '600' : '400' }}
                >
                  {s.nombre}
                </Texto>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Lista */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: ESPACIADO.lg, gap: ESPACIADO.md, paddingBottom: ESPACIADO.xxl }}
        showsVerticalScrollIndicator={false}
      >
        {ordenados.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: ESPACIADO.xxl, gap: ESPACIADO.md }}>
            <Texto fuente="serif" tamano={20} color={colores.textoSecundario} textAlign="center">
              {seccion === 'favoritos'
                ? 'Aún no tienes favoritos.\nToca el corazón en un versículo para guardarlo.'
                : seccion === 'notas'
                  ? 'Aún no tienes notas.\nToca el lápiz en un versículo para escribir una.'
                  : 'Aún no tienes marcadores.\nToca el marcador en un versículo para guardarlo.'}
            </Texto>
          </View>
        ) : (
          ordenados.map((item) => (
            <SavedItemRow
              key={item.id}
              item={item}
              extracto={extractos[claveDeVersiculo(item.referencia)]}
              onPulsar={() => onPulsar(item)}
              onEliminar={() => onEliminar(item)}
            />
          ))
        )}
      </ScrollView>

      {/* Editor de notas (edición) */}
      <NotaEditor
        referencia={editandoNota?.referencia ?? null}
        notaInicial={editandoNota?.tipo === 'nota' ? editandoNota : undefined}
        onGuardar={onGuardarNota}
        onCancelar={() => setEditandoNota(null)}
      />
    </View>
  );
}

export default LibraryScreen;
