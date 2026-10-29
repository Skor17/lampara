import type { VerseReference } from './biblia';

/**
 * Tipos de dominio — Biblioteca (decisión D3: SavedItem unificada, discriminada).
 *
 * - favoritos y marcadores: UNO por versículo → id = clave canónica "juan_3_16"
 * - notas: MÚLTIPLES por versículo → id = "nota_<timestamp>"
 */
interface BaseSaved {
  referencia: VerseReference;
  agregadoEn: string; // ISO 8601
}

export type SavedItem =
  | (BaseSaved & { id: string; tipo: 'favorito' })
  | (BaseSaved & { id: string; tipo: 'marcador'; etiqueta?: string })
  | {
      id: string; // "nota_1730000000000"
      tipo: 'nota';
      referencia: VerseReference;
      texto: string; // ≤ 5000 caracteres
      creadoEn: string; // ISO 8601
      actualizadoEn: string; // ISO 8601
    };

export type TipoSavedItem = SavedItem['tipo'];
