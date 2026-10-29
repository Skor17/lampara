/**
 * NotaEditor — modal de notas personales (F4a).
 * - referencia: null → cerrada.
 * - notaInicial: si existe → modo edición (actualiza actualizadoEn); si no → nota nueva.
 * - TextInput multilinea (máx 5000) + botones Cancelar / Guardar (primario).
 */
import React, { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { VerseReference } from '@/domain/tipos/biblia';
import type { SavedItem } from '@/domain/tipos/biblioteca';
import { formatearReferencia } from '@/lib/formateo';
import { ESPACIADO, RADIOS } from '@/theme/tokens';
import { useTema } from '@/hooks/useTema';
import { Texto } from '@/components/ui/Texto';
import { HojaInferior } from '@/components/ui/HojaInferior';

const MAX_CARACTERES = 5000;

export interface NotaEditorProps {
  referencia: VerseReference | null; // null → cerrada
  notaInicial?: SavedItem; // nota a editar (tipo 'nota')
  onGuardar: (texto: string) => void;
  onCancelar: () => void;
}

export function NotaEditor({ referencia, notaInicial, onGuardar, onCancelar }: NotaEditorProps) {
  const { colores } = useTema();
  const esEdicion = notaInicial?.tipo === 'nota';
  const [texto, setTexto] = useState(esEdicion ? notaInicial.texto : '');

  /* Al abrir con otra referencia/nota, resetear el texto */
  useEffect(() => {
    setTexto(notaInicial?.tipo === 'nota' ? notaInicial.texto : '');
  }, [referencia, notaInicial]);

  const visible = referencia !== null;
  const puedeGuardar = texto.trim().length > 0;

  return (
    <HojaInferior visible={visible} onCerrar={onCancelar}>
      <View style={{ gap: ESPACIADO.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Texto tamano={12} letterSpacing={2} color={colores.textoSecundario}>
              {esEdicion ? 'EDITAR NOTA' : 'NUEVA NOTA'}
            </Texto>
            <Texto fuente="serifBold" tamano={20}>
              {referencia ? formatearReferencia(referencia) : ''}
            </Texto>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar editor de notas"
            onPress={onCancelar}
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

        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder="Escribe tu nota (máx. 5000 caracteres)…"
          placeholderTextColor={colores.textoSecundario}
          multiline
          maxLength={MAX_CARACTERES}
          textAlignVertical="top"
          style={{
            minHeight: 160,
            maxHeight: 280,
            backgroundColor: colores.fondo,
            borderRadius: RADIOS.md,
            borderWidth: 1,
            borderColor: colores.borde,
            padding: ESPACIADO.md,
            fontSize: 15,
            color: colores.texto,
            lineHeight: 22,
          }}
        />

        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Texto tamano={11} color={colores.textoSecundario} style={{ alignSelf: 'center' }}>
            {texto.length}/{MAX_CARACTERES}
          </Texto>
        </View>

        <View style={{ flexDirection: 'row', gap: ESPACIADO.md }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancelar"
            onPress={onCancelar}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: ESPACIADO.md,
              borderRadius: RADIOS.pill,
              borderWidth: 1,
              borderColor: colores.borde,
            })}
          >
            <Texto tamano={15} color={colores.textoSecundario}>
              Cancelar
            </Texto>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Guardar nota"
            disabled={!puedeGuardar}
            onPress={() => {
              if (puedeGuardar) onGuardar(texto);
            }}
            style={({ pressed }) => ({
              opacity: (pressed ? 0.85 : 1) * (puedeGuardar ? 1 : 0.5),
              flex: 2,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: ESPACIADO.md,
              borderRadius: RADIOS.pill,
              backgroundColor: colores.acento,
            })}
          >
            <Texto tamano={15} color="#FFFFFF" estilo={{ fontWeight: '600' }}>
              Guardar
            </Texto>
          </Pressable>
        </View>
      </View>
    </HojaInferior>
  );
}

export default NotaEditor;
