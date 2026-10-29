/**
 * RootLayout — fuentes, tema, Stack base (§C.1).
 * - Splash visible hasta cargar las fuentes Cormorant Garamond.
 * - userInterfaceStyle según temaOscuro (Pergamino ↔ Nocturna).
 */
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Font from 'expo-font';
import { View, ActivityIndicator } from 'react-native';

import fuenteSerifRegular from '../assets/fonts/CormorantGaramond-Regular.ttf';
import fuenteSerifSemiBold from '../assets/fonts/CormorantGaramond-SemiBold.ttf';
import fuenteSerifItalic from '../assets/fonts/CormorantGaramond-Italic.ttf';

import { useSettingsStore } from '@/stores/useSettingsStore';
import { useVersionsStore } from '@/stores/useVersionsStore';
import { useTema } from '@/hooks/useTema';
import { FUENTES } from '@/theme/tipografia';

export default function RootLayout() {
  const temaOscuro = useSettingsStore((s) => s.preferencias.temaOscuro);
  const { colores } = useTema();
  const inicializarVersiones = useVersionsStore((s) => s.inicializar);

  const [fuentesCargadas, setFuentesCargadas] = React.useState(false);

  useEffect(() => {
    // Fuentes de Google Fonts (OFL) empaquetadas en assets/fonts.
    // H10: si useFonts falla, se continúa con la serif del sistema (el layout no depende de métricas).
    (async () => {
      try {
        await Font.loadAsync({
          [FUENTES.serif.regular]: fuenteSerifRegular,
          [FUENTES.serif.semiBold]: fuenteSerifSemiBold,
          [FUENTES.serif.italic]: fuenteSerifItalic,
        });
        setFuentesCargadas(true);
      } catch {
        setFuentesCargadas(true); // fallback: sistema
      }
    })();
  }, []);

  useEffect(() => {
    // Metadatos de versiones (RVR1960 embebida) + estado persistido de descarga.
    void inicializarVersiones();
  }, [inicializarVersiones]);

  if (!fuentesCargadas) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colores.fondo,
        }}
      >
        <ActivityIndicator size="large" color={colores.acento} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={temaOscuro ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colores.fondo },
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
