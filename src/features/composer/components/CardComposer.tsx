/**
 * CardComposer — generador de tarjeta PNG para compartir (F4b, §F.4).
 *
 * - Modal a pantalla completa (variante 'pleno' de HojaInferior).
 * - Título «Compartir versículo» + botón cerrar (×).
 * - PreviewCard centrado (3:4; captura 900×1200).
 * - 3 fondos conmutables (círculos 56 pt, anillo acento al activo):
 *   pergamino · nocturna · oro.
 * - «Compartir» → capture → hoja de compartir del sistema;
 *   error → mensaje peligro bajo el botón + retry.
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { Verse } from '@/domain/tipos/biblia';
import { VERSIONES_META } from '@/domain/const/versiones';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { HojaInferior } from '@/components/ui/HojaInferior';
import { useCompartirImagen, type FondoCompartir } from '../hooks/useCompartirImagen';
import { PreviewCard } from './PreviewCard';
import { COMPOR_TARJETA, ESPACIADO, RADIOS, SOMBRAS } from '@/theme/tokens';

const FONDOS: Array<{ id: FondoCompartir; nombre: string }> = [
  { id: 'pergamino', nombre: 'Pergamino' },
  { id: 'nocturna', nombre: 'Nocturna' },
  { id: 'oro', nombre: 'Oro' },
];

export interface CardComposerProps {
  verso: Verse | null; // null → cerrado
  onCerrar: () => void;
}

export function CardComposer({ verso, onCerrar }: CardComposerProps) {
  const versionActiva = useSettingsStore((s) => s.preferencias.versionActiva);
  const { colores } = useTema();
  const [fondo, setFondo] = useState<FondoCompartir>('pergamino');
  const { refViewShot, generando, error, compartir } = useCompartirImagen();

  const versionAbrev = VERSIONES_META.find((v) => v.id === versionActiva)?.abreviatura ?? versionActiva;

  /* Reset del fondo al abrir con otro versículo */
  useEffect(() => {
    if (verso) setFondo('pergamino');
  }, [verso]);

  const visible = verso !== null;
  if (!verso) {
    return null;
  }

  return (
    <HojaInferior visible={visible} onCerrar={onCerrar} alto="pleno" sinManija>
      <View style={{ flex: 1, gap: ESPACIADO.xl, paddingTop: ESPACIADO.xl }}>
        {/* Cabecera */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: ESPACIADO.lg }}>
          <Texto fuente="serifBold" tamano={20}>
            Compartir versículo
          </Texto>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            onPress={onCerrar}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
              width: 32,
              height: 32,
              borderRadius: RADIOS.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: `${colores.acento}1A`,
            })}
          >
            <Ionicons name="close" size={20} color={colores.acento} />
          </Pressable>
        </View>

        {/* Vista previa (el nodo que captura view-shot) */}
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <View style={{ width: 280, height: 374, ...SOMBRAS.elevada, borderRadius: RADIOS.md, overflow: 'hidden' }}>
            <PreviewCard ref={refViewShot} verso={verso} fondo={fondo} versionAbrev={versionAbrev} />
          </View>
        </View>

        {/* Fila de fondos */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: ESPACIADO.xl }}>
          {FONDOS.map((f) => {
            const activo = fondo === f.id;
            return (
              <Pressable
                key={f.id}
                accessibilityRole="button"
                accessibilityLabel={`Fondo ${f.nombre}`}
                onPress={() => setFondo(f.id)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.8 : 1,
                  alignItems: 'center',
                  gap: ESPACIADO.xs,
                })}
              >
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                    borderWidth: activo ? 3 : 1,
                    borderColor: activo ? colores.acento : colores.borde,
                    backgroundColor: COMPOR_TARJETA[f.id].swatch,
                    padding: 6,
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      borderRadius: 20,
                      backgroundColor: COMPOR_TARJETA[f.id].interior,
                    }}
                  />
                </View>
                <Texto tamano={11} color={activo ? colores.acento : colores.textoSecundario}>
                  {f.nombre}
                </Texto>
              </Pressable>
            );
          })}
        </View>

        {/* Controles */}
        <View style={{ gap: ESPACIADO.md, paddingHorizontal: ESPACIADO.lg, paddingBottom: ESPACIADO.xl }}>
          {error ? (
            <Texto tamano={13} color={colores.peligro} textAlign="center">
              {error}
            </Texto>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Compartir"
            disabled={generando}
            onPress={() => void compartir()}
            style={({ pressed }) => ({
              opacity: (pressed ? 0.9 : 1) * (generando ? 0.8 : 1),
              height: 52,
              borderRadius: RADIOS.pill,
              backgroundColor: colores.acento,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: ESPACIADO.sm,
            })}
          >
            {generando ? (
              <>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Texto tamano={15} color="#FFFFFF" estilo={{ fontWeight: '600' }}>
                  Generando…
                </Texto>
              </>
            ) : (
              <>
                <Ionicons name="paper-plane" size={18} color="#FFFFFF" />
                <Texto tamano={15} color="#FFFFFF" estilo={{ fontWeight: '600' }}>
                  Compartir
                </Texto>
              </>
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancelar"
            onPress={onCerrar}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
              height: 48,
              borderRadius: RADIOS.pill,
              borderWidth: 1,
              borderColor: colores.borde,
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <Texto tamano={15} color={colores.textoSecundario}>
              Cancelar
            </Texto>
          </Pressable>
        </View>
      </View>
    </HojaInferior>
  );
}

export default CardComposer;
