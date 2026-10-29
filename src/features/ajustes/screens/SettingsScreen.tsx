/**
 * SettingsScreen — pestaña «Ajustes» (F5, §C.7).
 * Secciones:
 * 1. Tamaño de texto (SelectorTamanoTexto, A−/A+, rango 16–28, preview en vivo)
 * 2. Modo de lectura (verso / párrafo)
 * 3. Versiones bíblicas (SelectorVersion; NVT/NVI «no disponible — requiere licencia»)
 * 4. Tema (SelectorTema: Pergamino ↔ Nocturna)
 * 5. Accesibilidad (animaciones on/off)
 * 6. Acerca de (versión + tagline)
 *
 * Todo se refleja de inmediato en la app (los stores son reactivos) y se persiste
 * (useSettingsStore, clave @lampara:ajustes).
 */
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useSettingsStore } from '@/stores/useSettingsStore';
import { useVersionsStore } from '@/stores/useVersionsStore';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { ESPACIADO, RADIOS } from '@/theme/tokens';
import { APP_INFO } from '@/domain/const/claves';
import { SelectorTamanoTexto } from '../components/SelectorTamanoTexto';
import { SelectorVersion } from '../components/SelectorVersion';
import { SelectorTema } from '../components/SelectorTema';
import type { ModoLectura } from '@/domain/tipos/ajustes';

const MODOS: Array<{ id: ModoLectura; nombre: string }> = [
  { id: 'verso', nombre: 'Versículo' },
  { id: 'parrafo', nombre: 'Párrafo' },
];

function Seccion({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  const { colores } = useTema();
  return (
    <View style={{ gap: ESPACIADO.md }}>
      <Texto tamano={12} letterSpacing={2} color={colores.textoSecundario}>
        {titulo.toUpperCase()}
      </Texto>
      {children}
    </View>
  );
}

export function SettingsScreen() {
  const { colores } = useTema();
  const preferencias = useSettingsStore((s) => s.preferencias);
  const setTamanoTexto = useSettingsStore((s) => s.setTamanoTexto);
  const setVersionActiva = useSettingsStore((s) => s.setVersionActiva);
  const alternarTema = useSettingsStore((s) => s.alternarTema);
  const setModoLectura = useSettingsStore((s) => s.setModoLectura);
  const alternarAnimaciones = useSettingsStore((s) => s.alternarAnimaciones);

  const versiones = useVersionsStore((s) => s.versiones);
  const listaVersiones = React.useMemo(() => Object.values(versiones), [versiones]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colores.fondo }}
      contentContainerStyle={{ padding: ESPACIADO.lg, gap: ESPACIADO.xl, paddingBottom: ESPACIADO.xxxl }}
      showsVerticalScrollIndicator={false}
    >
      <Texto fuente="serifBold" tamano={26}>
        Ajustes
      </Texto>

      {/* Tamaño de texto */}
      <Seccion titulo="Tamaño de texto">
        <SelectorTamanoTexto valor={preferencias.tamanoTexto} onCambio={setTamanoTexto} />
      </Seccion>

      {/* Modo de lectura */}
      <Seccion titulo="Modo de lectura">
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
          {MODOS.map((m) => {
            const activa = preferencias.modoLectura === m.id;
            return (
              <Pressable
                key={m.id}
                accessibilityRole="button"
                accessibilityLabel={`Leer por ${m.nombre.toLowerCase()}`}
                onPress={() => setModoLectura(m.id)}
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
                  {m.nombre}
                </Texto>
              </Pressable>
            );
          })}
        </View>
      </Seccion>

      {/* Versiones */}
      <Seccion titulo="Versión bíblica">
        <SelectorVersion
          versiones={listaVersiones}
          versionActiva={preferencias.versionActiva}
          onSeleccionar={setVersionActiva}
        />
      </Seccion>

      {/* Tema */}
      <Seccion titulo="Apariencia">
        <View
          style={{
            backgroundColor: colores.superficie,
            borderRadius: RADIOS.md,
            borderWidth: 1,
            borderColor: colores.borde,
            padding: ESPACIADO.lg,
          }}
        >
          <SelectorTema oscuro={preferencias.temaOscuro} onCambio={() => alternarTema()} />
        </View>
      </Seccion>

      {/* Accesibilidad */}
      <Seccion titulo="Accesibilidad">
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: colores.superficie,
            borderRadius: RADIOS.md,
            borderWidth: 1,
            borderColor: colores.borde,
            padding: ESPACIADO.lg,
          }}
        >
          <View style={{ gap: 2 }}>
            <Texto tamano={15}>Animaciones</Texto>
            <Texto tamano={12} color={colores.textoSecundario}>
              {preferencias.animaciones ? 'Activadas' : 'Desactivadas'}
            </Texto>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: preferencias.animaciones }}
            accessibilityLabel="Cambiar animaciones"
            onPress={() => alternarAnimaciones()}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              width: 52,
              height: 32,
              borderRadius: RADIOS.pill,
              backgroundColor: preferencias.animaciones ? colores.acento : colores.borde,
              alignItems: 'center',
              justifyContent: preferencias.animaciones ? 'flex-end' : 'flex-start',
              padding: 2,
            })}
          >
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: preferencias.animaciones ? '#0D1117' : '#FFFFFF',
              }}
            />
          </Pressable>
        </View>
      </Seccion>

      {/* Acerca de */}
      <Seccion titulo="Acerca de">
        <View
          style={{
            alignItems: 'center',
            gap: ESPACIADO.sm,
            paddingVertical: ESPACIADO.xl,
            backgroundColor: colores.superficie,
            borderRadius: RADIOS.md,
            borderWidth: 1,
            borderColor: colores.borde,
          }}
        >
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: `${colores.acento}22`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="flame" size={24} color={colores.acento} />
          </View>
          <Texto fuente="serifBold" tamano={20}>
            {APP_INFO.nombre}
          </Texto>
          <Texto tamano={13} color={colores.textoSecundario}>
            Versión {APP_INFO.version}
          </Texto>
          <Texto fuente="serifItalic" tamano={14} color={colores.textoSecundario} textAlign="center">
            «{APP_INFO.tagline}»
          </Texto>
        </View>
      </Seccion>
    </ScrollView>
  );
}

export default SettingsScreen;
