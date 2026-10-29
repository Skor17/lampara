import type { VerseReference } from './biblia';

/**
 * Tipos de dominio — Estudio de versículos.
 */

export type LenguajeOriginal = 'hebreo' | 'griego' | 'arameo';

export interface PalabraOriginal {
  palabraOriginal: string; // "ἀγαπάω"
  transliteracion: string; // "agapaō"
  transliteracionIPA: string; // "a.ɡaˈpaː.ɔː"
  definicion: string; // léxico breve en español
  usoEnElTexto: string; // cómo opera en ESTE versículo
  fueroStrong?: string; // "G26" (número Strong), opcional
}

export interface EstudioIdiomaOriginal {
  lenguaje: LenguajeOriginal;
  fraseOriginal?: string; // el versículo completo en lengua original
  transliteracionFrase?: string; // transliteración de toda la frase
  palabras: PalabraOriginal[]; // 2–6 palabras clave, ordenadas por relevancia
}

/** Estudio de un versículo. Clave: canónica (`juan_3_16`), independiente de versión. */
export interface StudyData {
  id: string; // = claveDeVersiculo(referencia)
  referencia: VerseReference;
  estudioProfundo: {
    contextoHistorico: string; // 1–2 párrafos
    significado: string; // 1–2 párrafos
    aplicacion: string; // 1 párrafo, aplicación práctica
  };
  idiomaOriginal: EstudioIdiomaOriginal;
  explicacionSencilla: string; // paráfrasis moderna, 3–5 líneas
  relacionados: VerseReference[]; // referencias cruzadas editoriales (3–6)
  actualizadoEn?: string; // ISO 8601, versionado del contenido
}
