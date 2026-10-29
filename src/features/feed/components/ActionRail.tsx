import React from 'react';
import { View } from 'react-native';

import { BotonIcono } from '@/components/ui/BotonIcono';
import { ESPACIADO } from '@/theme/tokens';

/**
 * ActionRail — columna derecha de acciones estilo TikTok (arriba→abajo):
 * corazón (favorito) · bookmark (marcador) · lápiz (notas, badge) ·
 * compartir (CardComposer) · libro abierto (estudio, StudySheet).
 * 44 pt, espaciado 16; activo → relleno acento.
 */
export interface ActionRailProps {
  esFavorito: boolean;
  esMarcador: boolean;
  conteoNotas: number;
  onFavoritar: () => void;
  onMarcar: () => void;
  onNotas: () => void;
  onCompartir: () => void;
  onEstudio: () => void;
}

export const ActionRail = React.memo(function ActionRail({
  esFavorito,
  esMarcador,
  conteoNotas,
  onFavoritar,
  onMarcar,
  onNotas,
  onCompartir,
  onEstudio,
}: ActionRailProps) {
  return (
    <View
      style={{
        position: 'absolute',
        right: ESPACIADO.lg,
        bottom: ESPACIADO.xxl,
        alignItems: 'center',
        gap: ESPACIADO.lg,
      }}
    >
      <BotonIcono
        icono="heart-outline"
        iconoActivo="heart"
        etiqueta={esFavorito ? 'Quitar favorito' : 'Favorito'}
        activo={esFavorito}
        onPulsar={onFavoritar}
      />
      <BotonIcono
        icono="bookmark-outline"
        iconoActivo="bookmark"
        etiqueta={esMarcador ? 'Quitar marcador' : 'Marcador'}
        activo={esMarcador}
        onPulsar={onMarcar}
      />
      <BotonIcono
        icono="create-outline"
        etiqueta="Notas"
        badge={conteoNotas}
        onPulsar={onNotas}
      />
      <BotonIcono icono="paper-plane-outline" etiqueta="Compartir" onPulsar={onCompartir} />
      <BotonIcono icono="book-open-outline" etiqueta="Estudio" onPulsar={onEstudio} />
    </View>
  );
});

export default ActionRail;
