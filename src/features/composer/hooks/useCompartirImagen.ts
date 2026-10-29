/**
 * useCompartirImagen — captura del ViewShot + hoja de compartir (F4b).
 *
 * Flujo (H6): captura EXPLÍCITA al pulsar «Compartir» (nunca al renderizar);
 * ref estable; try/catch con retry visible.
 *
 * capture() → PNG 900×1200 → Sharing.shareAsync(uri, { mimeType: 'image/png' }).
 */
import { useCallback, useRef, useState } from 'react';
import * as Sharing from 'expo-sharing';
import type ViewShot from 'react-native-view-shot';

export type FondoCompartir = 'pergamino' | 'nocturna' | 'oro';

const MSG_ERROR = 'No se pudo generar la imagen. Inténtalo de nuevo.';

export function useCompartirImagen() {
  const refViewShot = useRef<ViewShot | null>(null);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const compartir = useCallback(async () => {
    const ref = refViewShot.current;
    if (!ref) {
      setError(MSG_ERROR);
      return;
    }
    setGenerando(true);
    setError(null);
    try {
      const uri = await ref.capture({
        width: 900,
        height: 1200,
        format: 'png',
        quality: 1,
      });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          dialogTitle: 'Compartir versículo',
          dialogs: 'AndroidIntent',
        });
      } else {
        throw new Error('compartir no disponible en este dispositivo');
      }
    } catch {
      setError(MSG_ERROR);
    } finally {
      setGenerando(false);
    }
  }, []);

  return { refViewShot, generando, error, compartir };
}
