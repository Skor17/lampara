/**
 * LocalRepository — implementación de BibleRepository sobre el dataset embebido.
 *
 * - Carga con import estático (JSON en bundle: 100% offline, cero red).
 * - Construye en memoria, en el constructor, los índices:
 *   - Map<claveCanonica, Verse[]> por versión (índice por capítulo),
 *   - Map<claveCanonica, StudyData> para getEstudio,
 *   - FeedItem[] pre-ordenado (orden canónico) por modo, para getSecuenciaFeed,
 *   - arrays para getVersiculoAleatorio y getTarjetasDescubrir.
 * - Todo asíncrono (Promise) aunque sea local: la firma no cambia al migrar a red.
 */
import bibleSampleRaw from '../bible-sample.json';
import studySampleRaw from '../study-sample.json';
import discoverySampleRaw from '../discovery-sample.json';

import {
  LIBROS_BIBLIA,
  type Libro,
  type LibroId,
  type Verse,
  type VerseReference,
} from '@/domain/tipos/biblia';
import type { FeedItem } from '@/domain/tipos/feed';
import type { StudyData } from '@/domain/tipos/estudio';
import type { DiscoveryCard } from '@/domain/tipos/descubrir';
import type { BibleRepository } from '@/domain/tipos/repository';
import type { BibleVersion } from '@/domain/tipos/versiones';
import type { ModoLectura, ReadingPosition } from '@/domain/tipos/ajustes';
import { VERSIONES_META } from '@/domain/const/versiones';
import { claveDeVersiculo } from '@/lib/claves';

/* ------------------------------------------------------------------ */
/* Formas crudas del JSON (schema v1)                                  */
/* ------------------------------------------------------------------ */

interface RawVersiculo {
  n: number;
  texto: string;
  parrafoId?: string;
  refCruzadas?: Array<{ libroId: string; capitulo: number; versiculo?: number }>;
}

interface RawCapitulo {
  libroId: string;
  capitulo: number;
  versiculos: RawVersiculo[];
}

interface RawBibleSample {
  schemaVersion: number;
  version: { id: string; nombre: string; abreviatura: string; esPublico: boolean };
  capitulos: RawCapitulo[];
}

const bibleSample = bibleSampleRaw as unknown as RawBibleSample;
const studySample = studySampleRaw as unknown as StudyData[];
const discoverySample = discoverySampleRaw as unknown as DiscoveryCard[];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function normalizarRef(r: { libroId: string; capitulo: number; versiculo?: number }): VerseReference {
  return {
    libroId: r.libroId as LibroId,
    capitulo: r.capitulo,
    ...(r.versiculo ? { versiculo: r.versiculo } : {}),
  };
}

function ordenCanonico(libroId: LibroId, capitulo: number, versiculo: number): number {
  const libro = LIBROS_BIBLIA.find((l) => l.id === libroId);
  const posLibro = libro ? libro.orden : 999;
  return posLibro * 100000 + capitulo * 1000 + versiculo;
}

function barajar<T>(arr: readonly T[]): T[] {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/* ------------------------------------------------------------------ */
/* LocalRepository                                                     */
/* ------------------------------------------------------------------ */

export class LocalRepository implements BibleRepository {
  /** Verses indexados por clave canónica, en orden canónico global. */
  private readonly versiculosPorVersion: Map<string, Verse[]>;
  /** Capítulo → versículos (para getCapitulo). */
  private readonly capitulosPorVersion: Map<string, Map<string, Verse[]>>;
  /** Estudio por clave canónica. */
  private readonly estudios: Map<string, StudyData>;
  /** Feed pre-ordenado por modo. */
  private readonly feedVerso: FeedItem[];
  private readonly feedParrafo: FeedItem[];

  constructor() {
    const versionId = bibleSample.version.id;

    /* --- índice de versículos (orden canónico global) --- */
    const todos: Verse[] = [];
    const porCapitulo = new Map<string, Verse[]>();

    for (const cap of bibleSample.capitulos) {
      const capKey = `${cap.libroId}_${cap.capitulo}`;
      const lista: Verse[] = [];
      for (const v of cap.versiculos) {
        const verso: Verse = {
          id: `${versionId}:${cap.libroId}_${cap.capitulo}_${v.n}`,
          versionId,
          libroId: cap.libroId as LibroId,
          capitulo: cap.capitulo,
          versiculo: v.n,
          texto: v.texto,
          parrafoId: v.parrafoId,
          referenciasCruzadas: (v.refCruzadas ?? []).map(normalizarRef),
          metadatos: {
            palabras: v.texto.split(/\s+/).filter(Boolean).length,
          },
        };
        lista.push(verso);
        todos.push(verso);
      }
      porCapitulo.set(capKey, lista);
    }

    // Orden canónico global (libro → capítulo → versículo)
    todos.sort(
      (a, b) =>
        ordenCanonico(a.libroId, a.capitulo, a.versiculo) -
        ordenCanonico(b.libroId, b.capitulo, b.versiculo),
    );

    this.versiculosPorVersion = new Map([[versionId, todos]]);
    this.capitulosPorVersion = new Map([[versionId, porCapitulo]]);

    /* --- índice de estudios --- */
    this.estudios = new Map(studySample.map((s) => [s.id, s]));

    /* --- feeds pre-ordenados --- */
    this.feedVerso = todos.map((verso) => ({ tipo: 'verso' as const, id: verso.id, verso }));
    this.feedParrafo = this.construirFeedParrafo(todos);
  }

  /** Agrupa versículos contiguos por parrafoId (ausente → párrafo de 1 versículo). */
  private construirFeedParrafo(todos: Verse[]): FeedItem[] {
    const versionId = todos[0]?.versionId ?? 'rvr1960';
    const items: FeedItem[] = [];
    let actual: { parrafoId: string; versiculos: Verse[] } | null = null;

    for (const verso of todos) {
      // Un cambio de libro/capítulo rompe la continuidad de párrafo.
      const pid = verso.parrafoId ?? `${verso.libroId}-${verso.capitulo}-${verso.versiculo}`;
      const contiguo =
        actual !== null &&
        actual.versiculos[actual.versiculos.length - 1].libroId === verso.libroId &&
        actual.versiculos[actual.versiculos.length - 1].capitulo === verso.capitulo &&
        actual.parrafoId === pid;

      if (contiguo && actual) {
        actual.versiculos.push(verso);
      } else {
        if (actual) {
          items.push(this.aParrafoItem(versionId, actual));
        }
        actual = { parrafoId: pid, versiculos: [verso] };
      }
    }
    if (actual) {
      items.push(this.aParrafoItem(versionId, actual));
    }
    return items;
  }

  private aParrafoItem(versionId: string, grupo: { parrafoId: string; versiculos: Verse[] }): FeedItem {
    const primero = grupo.versiculos[0];
    const ultimo = grupo.versiculos[grupo.versiculos.length - 1];
    const referencia: VerseReference = {
      libroId: primero.libroId,
      capitulo: primero.capitulo,
      versiculo: primero.versiculo,
    };
    if (grupo.versiculos.length > 1 && ultimo.versiculo !== primero.versiculo) {
      referencia.rangoVersiculos = [primero.versiculo, ultimo.versiculo];
    }
    return {
      tipo: 'parrafo',
      id: `${versionId}:${grupo.parrafoId}`,
      versionId,
      referencia,
      versiculos: grupo.versiculos,
    };
  }

  /* ----------------------------- API ----------------------------- */

  async listarVersiones(): Promise<BibleVersion[]> {
    return VERSIONES_META.map((v) => ({ ...v }));
  }

  async getLibros(): Promise<Libro[]> {
    return LIBROS_BIBLIA.map((l) => ({ ...l }));
  }

  async getCapitulo(
    versionId: string,
    ref: { libroId: LibroId; capitulo: number },
  ): Promise<Verse[]> {
    const porCap = this.capitulosPorVersion.get(versionId);
    const cap = porCap?.get(`${ref.libroId}_${ref.capitulo}`);
    if (!cap) {
      throw new Error(`Capítulo no disponible en el dataset: ${ref.libroId} ${ref.capitulo} (${versionId})`);
    }
    return [...cap];
  }

  async getVersiculo(versionId: string, ref: VerseReference): Promise<Verse> {
    const todos = this.versiculosPorVersion.get(versionId) ?? [];
    const clave = claveDeVersiculo(ref);
    const verso = todos.find((v) => claveDeVersiculo({ libroId: v.libroId, capitulo: v.capitulo, versiculo: v.versiculo }) === clave);
    if (!verso) {
      throw new Error(`Versículo no disponible en el dataset: ${clave} (${versionId})`);
    }
    return { ...verso };
  }

  async getSecuenciaFeed(
    versionId: string,
    modo: ModoLectura,
    desde: ReadingPosition | VerseReference | null,
    limite: number,
  ): Promise<FeedItem[]> {
    const feed = modo === 'parrafo' ? this.feedParrafo : this.feedVerso;

    let inicio = 0;
    if (desde) {
      const clave = claveDeVersiculo(desde);
      // Localiza el item que contiene la posición (modo párrafo: el bloque
      // que incluye el versículo, para no perder la posición al reiniciar).
      const idx = feed.findIndex((item) => {
        if (item.tipo === 'verso') {
          return claveDeVersiculo({
            libroId: item.verso.libroId,
            capitulo: item.verso.capitulo,
            versiculo: item.verso.versiculo,
          }) === clave;
        }
        return item.versiculos.some(
          (v) =>
            claveDeVersiculo({
              libroId: v.libroId,
              capitulo: v.capitulo,
              versiculo: v.versiculo,
            }) === clave,
        );
      });
      inicio = idx >= 0 ? idx : 0;
    }

    return feed.slice(inicio, inicio + limite);
  }

  async getVersiculoAleatorio(
    versionId: string,
    filtro?: { testamento?: 'AT' | 'NT' },
  ): Promise<Verse> {
    const todos = this.versiculosPorVersion.get(versionId) ?? [];
    let candidatos = todos;
    if (filtro?.testamento) {
      const ids = new Set(LIBROS_BIBLIA.filter((l) => l.testamento === filtro.testamento).map((l) => l.id));
      candidatos = todos.filter((v) => ids.has(v.libroId));
    }
    if (candidatos.length === 0) {
      throw new Error('No hay versículos en el dataset para ese filtro');
    }
    return { ...candidatos[Math.floor(Math.random() * candidatos.length)] };
  }

  async getEstudio(ref: VerseReference): Promise<StudyData | null> {
    return this.estudios.get(claveDeVersiculo(ref)) ?? null;
  }

  async getTarjetasDescubrir(limite: number, evitarIds?: string[]): Promise<DiscoveryCard[]> {
    const evitar = new Set(evitarIds ?? []);
    const disponibles = discoverySample.filter((c) => !evitar.has(c.id));
    const fuente = disponibles.length > 0 ? disponibles : discoverySample;
    return barajar(fuente).slice(0, limite).map((c) => ({ ...c }));
  }
}
