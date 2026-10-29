import { NOCTURNA, PEGAMINO, type NombreTema, type Paleta } from '@/theme/tokens';
import { useSettingsStore } from '@/stores/useSettingsStore';

/**
 * Resuelve la paleta activa según temaOscuro.
 * false → «Pergamino» (claro) · true → «Nocturna» (oscuro).
 */
export function useTema(): {
  tema: NombreTema;
  colores: Paleta;
  oscuro: boolean;
} {
  const temaOscuro = useSettingsStore((s) => s.preferencias.temaOscuro);
  const tema: NombreTema = temaOscuro ? 'nocturna' : 'pergamino';
  const colores = temaOscuro ? NOCTURNA : PEGAMINO;
  return { tema, colores, oscuro: temaOscuro };
}
