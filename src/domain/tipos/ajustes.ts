import type { LibroId } from './biblia';

/**
 * Tipos de dominio — Ajustes y posición de lectura (agrupados aquí por decisión de diseño).
 */

export type ModoLectura = 'verso' | 'parrafo';

/** Posición de lectura persistida. Se actualiza al cambiar de página del feed. */
export interface ReadingPosition {
  libroId: LibroId;
  capitulo: number;
  versiculo: number; // verseIndex de la posición
  versionId: string;
  modo: ModoLectura;
  actualizadoEn: string; // ISO 8601
}

export interface Preferences {
  tamanoTexto: number; // 16–28 (paso 1), por defecto 20
  versionActiva: string; // "rvr1960"
  temaOscuro: boolean; // false → "Pergamino", true → "Nocturna"
  modoLectura: ModoLectura; // por defecto "verso"
  animaciones: boolean; // por defecto true (accesibilidad)
}

/** Tipo reservado para el futuro (sin login en el prototipo). No se persiste ahora. */
export interface UserProfile {
  nombre?: string;
  creadoEn: string; // ISO 8601
}
