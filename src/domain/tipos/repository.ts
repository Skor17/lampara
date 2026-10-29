import type { FeedItem } from './feed';
import type { DiscoveryCard } from './descubrir';
import type { BibleVersion } from './versiones';
import type { Libro, Testamento, Verse, VerseReference } from './biblia';
import type { StudyData } from './estudio';
import type { ModoLectura, ReadingPosition } from './ajustes';

/**
 * Contrato único de la capa de datos.
 * Las features NUNCA tocan JSON ni el LocalRepository directamente: solo esta interfaz.
 */
export interface BibleRepository {
  /** Metadatos de versiones (RVR1960/NVT/NVI) fusionados con estado de descarga. */
  listarVersiones(): Promise<BibleVersion[]>;

  /** Estructura canónica de 66 libros. */
  getLibros(): Promise<Libro[]>;

  /** Versículos de un capítulo en una versión. */
  getCapitulo(
    versionId: string,
    ref: { libroId: Libro['id']; capitulo: number },
  ): Promise<Verse[]>;

  /** Un versículo exacto. */
  getVersiculo(versionId: string, ref: VerseReference): Promise<Verse>;

  /**
   * Página de la cola del feed, continuando desde `desde` (null → inicio).
   * Ya aplica el modo verso/párrafo.
   *
   * `desde` admite una posición persistida (ReadingPosition) o una referencia
   * cruda (VerseReference, p. ej. un salto pendiente); ambas llevan libroId/capitulo/versiculo.
   */
  getSecuenciaFeed(
    versionId: string,
    modo: ModoLectura,
    desde: ReadingPosition | VerseReference | null,
    limite: number,
  ): Promise<FeedItem[]>;

  /** Versículo aleatorio (uniforme sobre el dataset). */
  getVersiculoAleatorio(
    versionId: string,
    filtro?: { testamento?: Testamento },
  ): Promise<Verse>;

  /** Estudio de un versículo; null si no hay contenido editorial. */
  getEstudio(ref: VerseReference): Promise<StudyData | null>;

  /** Tarjetas de Descubrir; evita duplicados recientes vía `evitarIds`. */
  getTarjetasDescubrir(limite: number, evitarIds?: string[]): Promise<DiscoveryCard[]>;
}
