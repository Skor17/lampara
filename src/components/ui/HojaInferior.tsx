import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ESPACIADO, RADIOS } from '@/theme/tokens';
import { DURACIONES, SPRINGS } from '@/theme/animaciones';
import { useTema } from '@/hooks/useTema';

/**
 * HojaInferior — bottom sheet (Modal nativo + Animated spring `hoja`).
 * - `alto: 'auto'` → el contenido define la altura (alineado al borde inferior).
 * - `alto: 'pleno'` → pantalla completa (variante del composer).
 * Decisión: sin react-native-bottom-sheet (una dependencia menos, control total del spring).
 */
export interface HojaInferiorProps {
  visible: boolean;
  onCerrar: () => void;
  alto?: 'auto' | 'pleno';
  children: React.ReactNode;
  estiloCabecera?: StyleProp<ViewStyle>;
  sinManija?: boolean;
}

export function HojaInferior({
  visible,
  onCerrar,
  alto = 'auto',
  children,
  estiloCabecera,
  sinManija = false,
}: HojaInferiorProps) {
  const { colores, oscuro } = useTema();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(alto === 'pleno' ? 0 : 48)).current;
  const opacidad = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) {
      opacidad.setValue(0);
      translateY.setValue(alto === 'pleno' ? 0 : 48);
      Animated.parallel([
        Animated.timing(opacidad, {
          toValue: 1,
          duration: DURACIONES.fadePagina,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          ...SPRINGS.hoja,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      opacidad.setValue(0);
    }
  }, [visible, alto, opacidad, translateY]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCerrar} statusBarTranslucent>
      <Animated.View
        style={{
          flex: 1,
          backgroundColor: oscuro ? 'rgba(0,0,0,0.6)' : 'rgba(26,18,6,0.45)',
          opacity: opacidad,
          justifyContent: 'flex-end',
        }}
      >
        {/* tapping el fondo cierra */}
        <Pressable style={{ flex: 1 }} onPress={onCerrar} />

        <Animated.View
          style={[
            {
              backgroundColor: colores.superficie,
              borderTopLeftRadius: alto === 'pleno' ? 0 : RADIOS.xl,
              borderTopRightRadius: alto === 'pleno' ? 0 : RADIOS.xl,
              paddingBottom: alto === 'pleno' ? insets.bottom : ESPACIADO.lg,
              transform: [{ translateY }],
            },
            alto === 'pleno'
              ? {
                  flex: 1,
                  paddingTop: insets.top,
                  borderTopLeftRadius: 0,
                  borderTopRightRadius: 0,
                }
              : {
                  // 'auto': altura de contenido con suelo y tope (el contenido
                  // puede incluir un ScrollView flex:1).
                  minHeight: 460,
                  maxHeight: '88%',
                },
          ]}
        >
          {!sinManija && alto === 'auto' && (
            <View style={{ alignItems: 'center', paddingVertical: ESPACIADO.sm }}>
              <View
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: RADIOS.pill,
                  backgroundColor: colores.borde,
                }}
              />
            </View>
          )}
          <View style={estiloCabecera}>{children}</View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

export default HojaInferior;
