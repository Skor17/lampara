/**
 * PreviewCard — la tarjeta estilo pergamino que se captura con view-shot (F.4).
 *
 * - forwardRef → es el componente que captura `view-shot`.
 * - Compuesta en el espacio de captura (900×1200) y escalada a ≈280 pt en pantalla.
 * - Composición (de arriba a abajo, centrado):
 *   1. Ornamento «— ✦ —» (16, acentoProfundo), margen superior 96.
 *   2. Texto del versículo: serif 40, lineHeight 1.5, ancho máx. 76 %.
 *   3. Referencia «JUAN 3:16»: 22, mayúsculas, letterSpacing 4, acentoProfundo.
 *   4. Pie «LÁMPARA · RVR1960»: 14, letterSpacing 3, texto al 60 %, margen inferior 96.
 */
import React, { forwardRef } from 'react';
import { Image, Text, View } from 'react-native';
import ViewShot from 'react-native-view-shot';

import type { Verse } from '@/domain/tipos/biblia';
import { formatearReferencia } from '@/lib/formateo';
import { APP_INFO } from '@/domain/const/claves';
import { FUENTES } from '@/theme/tipografia';
import { COMPOR_TARJETA } from '@/theme/tokens';
import type { FondoCompartir } from '../hooks/useCompartirImagen';

/** Dimensiones del espacio de captura (PNG final 900×1200). */
const CAP_ANCHO = 900;
const CAP_ALTO = 1200;
/** Ancho en pantalla ≈ 280 pt (3:4). */
const PANT_ANCHO = 280;
const ESCALA = PANT_ANCHO / CAP_ANCHO;

// Assets en assets/fondos/ (raíz del proyecto). Import estático (Metro).
import fondoPergamino from '../../../../assets/fondos/pergamino.jpg';
import fondoNocturna from '../../../../assets/fondos/nocturna.jpg';
import fondoOro from '../../../../assets/fondos/oro.jpg';

const FONDOS: Record<FondoCompartir, { uri: number; texto: string; acento: string }> = {
  pergamino: { uri: fondoPergamino, ...COMPOR_TARJETA.pergamino },
  nocturna: { uri: fondoNocturna, ...COMPOR_TARJETA.nocturna },
  oro: { uri: fondoOro, ...COMPOR_TARJETA.oro },
};

export interface PreviewCardProps {
  verso: Verse;
  fondo: FondoCompartir;
  versionAbrev: string;
}

export const PreviewCard = forwardRef<ViewShot, PreviewCardProps>(function PreviewCard(
  { verso, fondo, versionAbrev },
  ref,
) {
  const cfg = FONDOS[fondo];
  const referencia = formatearReferencia({
    libroId: verso.libroId,
    capitulo: verso.capitulo,
    versiculo: verso.versiculo,
  }).toUpperCase();

  return (
    <ViewShot
      ref={ref}
      options={{ width: CAP_ANCHO, height: CAP_ALTO, format: 'png', quality: 1 }}
      style={{
        width: CAP_ANCHO,
        height: CAP_ALTO,
        transform: [{ scale: ESCALA }],
        overflow: 'hidden',
      }}
    >
      <View style={{ width: CAP_ANCHO, height: CAP_ALTO }}>
        <Image source={cfg.uri} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: CAP_ANCHO * 0.12,
          }}
        >
          {/* 1. Ornamento */}
          <Text style={{ fontSize: 16, color: cfg.acento, marginBottom: 48 }}>— ✦ —</Text>

          {/* 2. Texto del versículo */}
          <Text
            style={{
              fontFamily: FUENTES.serif.regular,
              fontSize: 40,
              lineHeight: 60,
              color: cfg.texto,
              textAlign: 'center',
              maxWidth: CAP_ANCHO * 0.76,
            }}
          >
            «{verso.texto}»
          </Text>

          {/* 3. Referencia */}
          <Text
            style={{
              fontSize: 22,
              letterSpacing: 4,
              color: cfg.acento,
              marginTop: 48,
              textAlign: 'center',
            }}
          >
            {referencia}
          </Text>

          {/* 4. Pie */}
          <Text
            style={{
              fontSize: 14,
              letterSpacing: 3,
              color: `${cfg.texto}99`,
              marginTop: 'auto',
              marginBottom: 96,
              textAlign: 'center',
            }}
          >
            {APP_INFO.pieTarjeta} · {versionAbrev}
          </Text>
        </View>
      </View>
    </ViewShot>
  );
});

export default PreviewCard;
