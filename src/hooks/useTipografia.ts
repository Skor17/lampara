import { escalas, type EscalasTipografia } from '@/theme/tipografia';
import { useSettingsStore } from '@/stores/useSettingsStore';

/**
 * Resuelve las escalas tipográficas según tamanoTexto (16–28).
 * El versículo es el único texto que escala con tamanoTexto.
 */
export function useTipografia(): {
  tamanoTexto: number;
  escalas: EscalasTipografia;
} {
  const tamanoTexto = useSettingsStore((s) => s.preferencias.tamanoTexto);
  return { tamanoTexto, escalas: escalas(tamanoTexto) };
}
