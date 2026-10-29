import type { VerseReference } from './biblia';

/**
 * Tipos de dominio — Descubrir.
 */

export type TipoDiscoveryCard =
  | 'verso-aleatorio'
  | 'contexto-historico'
  | 'cultura'
  | 'dato-curioso';

export interface DiscoveryCard {
  id: string; // "desc-cult-001"
  tipo: TipoDiscoveryCard;
  titulo: string; // español, ≤ 60 caracteres
  contenido: string; // español, 40–180 palabras
  versoReferencia?: VerseReference; // opcional: enlace a un versículo real
  imagen?: string; // nombre de asset en assets/descubrir (sin ruta), opcional
}
