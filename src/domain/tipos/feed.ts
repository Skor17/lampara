import type { Verse, VerseReference } from './biblia';

/**
 * Tipos de dominio — Feed.
 */

/** Elemento de la cola del feed principal (discriminada por `tipo`). */
export type FeedItem =
  | {
      tipo: 'verso';
      id: string; // = verso.id
      verso: Verse;
    }
  | {
      tipo: 'parrafo';
      id: string; // `${versionId}:${parrafoId}`
      versionId: string;
      referencia: VerseReference; // referencia del PRIMER versículo del párrafo
      versiculos: Verse[]; // versículos contiguos agrupados por parrafoId
    };
