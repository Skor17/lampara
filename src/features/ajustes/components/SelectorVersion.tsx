/**
 * SelectorVersion — versiones bíblicas (F5, §C.7 / §H1).
 *
 * - RVR1960: activa (embebida, dominio público).
 * - NVT/NVI: deshabilitadas, etiqueta «No disponible — requiere licencia».
 *   Si la versión no está disponible en app → botón «Descargar» que, en el
 *   prototipo, intenta `descargarVersion` y muestra «No disponible sin licencia»
 *   (pipeline real: §E.5, post-prototipo, con FileSystem + checksum).
 */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { BibleVersion } from '@/domain/tipos/versiones';
import { useVersionsStore } from '@/stores/useVersionsStore';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { ESPACIADO, RADIOS } from '@/theme/tokens';

export interface SelectorVersionProps {
  versiones: BibleVersion[];
  versionActiva: string;
  onSeleccionar: (id: string) => void;
}

export function SelectorVersion({ versiones, versionActiva, onSeleccionar }: SelectorVersionProps) {
  const { colores } = useTema();
  const descargarVersion = useVersionsStore((s) => s.descargarVersion);
  const [intentando, setIntentando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<Record<string, string>>({});

  const alIntentarDescargar = async (id: string) => {
    setIntentando(id);
    setAviso((a) => ({ ...a, [id]: '' }));
    const res = await descargarVersion(id);
    if (res.ok) {
      onSeleccionar(id);
    } else {
      setAviso((a) => ({ ...a, [id]: 'No disponible sin licencia' }));
    }
    setIntentando(null);
  };

  return (
    <View style={{ gap: ESPACIADO.md }}>
      {versiones.map((v) => {
        const activa = v.id === versionActiva;
        const disponible = v.disponibleEnApp;
        return (
          <View
            key={v.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: ESPACIADO.md,
              backgroundColor: colores.superficie,
              borderRadius: RADIOS.md,
              borderWidth: 1,
              borderColor: activa ? colores.acento : colores.borde,
              padding: ESPACIADO.lg,
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: ESPACIADO.sm }}>
                <Texto
                  fuente="serifBold"
                  tamano={16}
                  color={disponible ? colores.texto : colores.textoSecundario}
                >
                  {v.nombre}
                </Texto>
                {activa ? (
                  <View
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      borderRadius: RADIOS.pill,
                      backgroundColor: `${colores.acento}22`,
                    }}
                  >
                    <Texto tamano={10} color={colores.acento}>
                      Activa
                    </Texto>
                  </View>
                ) : null}
              </View>
              <Texto tamano={12} color={colores.textoSecundario}>
                {v.abreviatura}
                {disponible
                  ? ' · Embebida en la app'
                  : v.notaLicencia
                    ? ` · ${v.notaLicencia}`
                    : ''}
              </Texto>
              {!disponible ? (
                <Texto tamano={12} color={colores.peligro}>
                  No disponible — requiere licencia
                </Texto>
              ) : null}
              {aviso[v.id] ? (
                <Texto tamano={12} color={colores.textoSecundario}>
                  {aviso[v.id]}
                </Texto>
              ) : null}
            </View>

            {disponible ? (
              activa ? (
                <Ionicons name="checkmark-circle" size={22} color={colores.acento} />
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Seleccionar ${v.nombre}`}
                  onPress={() => onSeleccionar(v.id)}
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.7 : 1,
                    paddingHorizontal: ESPACIADO.md,
                    paddingVertical: ESPACIADO.sm,
                    borderRadius: RADIOS.pill,
                    borderWidth: 1,
                    borderColor: colores.acento,
                  })}
                >
                  <Texto tamano={12} color={colores.acento}>
                    Usar
                  </Texto>
                </Pressable>
              )
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Descargar ${v.nombre}`}
                disabled={intentando === v.id}
                onPress={() => void alIntentarDescargar(v.id)}
                style={({ pressed }) => ({
                  opacity: (pressed ? 0.7 : 1) * (intentando === v.id ? 0.5 : 1),
                  paddingHorizontal: ESPACIADO.md,
                  paddingVertical: ESPACIADO.sm,
                  borderRadius: RADIOS.pill,
                  borderWidth: 1,
                  borderColor: colores.borde,
                })}
              >
                <Texto tamano={12} color={colores.textoSecundario}>
                  {intentando === v.id ? '…' : 'Descargar'}
                </Texto>
              </Pressable>
            )}
          </View>
        );
      })}
    </View>
  );
}

export default SelectorVersion;
