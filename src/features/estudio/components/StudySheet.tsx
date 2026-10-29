/**
 * StudySheet — bottom sheet de estudio con 4 sub-secciones (F2):
 * 1. Estudio Profundo (contexto/significado/aplicación)
 * 2. Idioma Original (léxico hebreo/griego con IPA)
 * 3. Explicación Sencilla (paráfrasis)
 * 4. Versículos Relacionados (clicables → navegan al versículo)
 *
 * - referencia: null → cerrada.
 * - Fallback: si getEstudio devuelve null, cada pestaña muestra
 *   «Estudio en preparación…» (nunca rompe la app).
 */
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { VerseReference } from '@/domain/tipos/biblia';
import { formatearReferencia } from '@/lib/formateo';
import { ESPACIADO, RADIOS } from '@/theme/tokens';
import { useTema } from '@/hooks/useTema';
import { useTipografia } from '@/hooks/useTipografia';
import { Texto } from '@/components/ui/Texto';
import { Cargando } from '@/components/ui/Cargando';
import { HojaInferior } from '@/components/ui/HojaInferior';
import { useStudyData } from '../hooks/useStudyData';
import { EstudioProfundoView } from './EstudioProfundoView';
import { IdiomaOriginalView } from './IdiomaOriginalView';
import { ExplicacionSencillaView } from './ExplicacionSencillaView';
import { RelacionadosView } from './RelacionadosView';

type Pestana = 'profundo' | 'idioma' | 'sencilla' | 'relacionados';

const PESTANAS: Array<{ id: Pestana; nombre: string; icono: 'library' | 'chatbox-ellipses' | 'bulb' | 'link' }> = [
  { id: 'profundo', nombre: 'Estudio', icono: 'library' },
  { id: 'idioma', nombre: 'Idioma', icono: 'chatbox-ellipses' },
  { id: 'sencilla', nombre: 'Sencilla', icono: 'bulb' },
  { id: 'relacionados', nombre: 'Relacionados', icono: 'link' },
];

const MSG_SIN_ESTUDIO = 'Estudio en preparación. Pronto verás aquí el contenido editorial.';

export interface StudySheetProps {
  referencia: VerseReference | null; // null → cerrada
  versionActiva: string;
  onCerrar: () => void;
  onNavegarA: (ref: VerseReference) => void;
}

export function StudySheet({ referencia, onCerrar, onNavegarA }: StudySheetProps) {
  const { colores } = useTema();
  const { escalas } = useTipografia();
  const { cargando, datos } = useStudyData(referencia);
  const [pestanaActiva, setPestanaActiva] = useState<Pestana>('profundo');

  const visible = referencia !== null;

  return (
    <HojaInferior visible={visible} onCerrar={onCerrar}>
      <View style={{ gap: ESPACIADO.md }}>
        {/* Cabecera */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: ESPACIADO.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Texto tamano={12} letterSpacing={2} color={colores.textoSecundario}>
              ESTUDIO
            </Texto>
            <Texto fuente="serifBold" tamano={escalas.tituloSeccion}>
              {referencia ? formatearReferencia(referencia) : ''}
            </Texto>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar estudio"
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

        {/* Pestañas */}
        <View style={{ flexDirection: 'row', gap: ESPACIADO.sm }}>
          {PESTANAS.map((p) => {
            const activa = pestanaActiva === p.id;
            return (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={p.nombre}
                onPress={() => setPestanaActiva(p.id)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.7 : 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingHorizontal: ESPACIADO.md,
                  paddingVertical: ESPACIADO.sm,
                  borderRadius: RADIOS.pill,
                  borderWidth: 1,
                  borderColor: activa ? colores.acento : colores.borde,
                  backgroundColor: activa ? `${colores.acento}1A` : 'transparent',
                })}
              >
                <Ionicons name={p.icono} size={14} color={activa ? colores.acento : colores.textoSecundario} />
                <Texto
                  tamano={12}
                  color={activa ? colores.acento : colores.textoSecundario}
                  estilo={{ fontWeight: activa ? '600' : '400' }}
                >
                  {p.nombre}
                </Texto>
              </Pressable>
            );
          })}
        </View>

        {/* Contenido */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingVertical: ESPACIADO.md, gap: ESPACIADO.lg }}
          showsVerticalScrollIndicator={false}
        >
          {cargando ? (
            <Cargando texto="Cargando estudio…" />
          ) : !datos ? (
            <View style={{ paddingVertical: ESPACIADO.xl, alignItems: 'center' }}>
              <Ionicons name="hourglass-outline" size={28} color={colores.textoSecundario} />
              <View style={{ height: ESPACIADO.md }} />
              <Texto tamano={escalas.cuerpo} color={colores.textoSecundario} textAlign="center">
                {MSG_SIN_ESTUDIO}
              </Texto>
            </View>
          ) : pestanaActiva === 'profundo' ? (
            <EstudioProfundoView datos={datos.estudioProfundo} tamanoTexto={escalas.versiculo} />
          ) : pestanaActiva === 'idioma' ? (
            <IdiomaOriginalView datos={datos.idiomaOriginal} />
          ) : pestanaActiva === 'sencilla' ? (
            <ExplicacionSencillaView texto={datos.explicacionSencilla} tamanoTexto={escalas.versiculo} />
          ) : (
            <RelacionadosView refs={datos.relacionados} onPulsar={onNavegarA} />
          )}
        </ScrollView>
      </View>
    </HojaInferior>
  );
}

export default StudySheet;
