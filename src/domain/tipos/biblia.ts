/**
 * Tipos de dominio — Biblia.
 * Puro: sin imports de React ni de stores.
 */

export type Testamento = 'AT' | 'NT';

/** Libro canónico. 66 libros en orden bíblico (AT 1–39, NT 40–66). */
export interface Libro {
  id: string; // slug sin acentos: "juan", "1-samuel"
  nombre: string; // español: "Juan"
  abreviatura: string; // "Jn"
  testamento: Testamento;
  numCapitulos: number;
  orden: number; // 1..66 (orden canónico)
}

/** Lista canónica completa: 66 entradas (ver §B.1.1 de ARCHITECTURE.md). */
export const LIBROS_BIBLIA: readonly Libro[] = [
  { id: 'genesis', nombre: 'Génesis', abreviatura: 'Gn', testamento: 'AT', numCapitulos: 50, orden: 1 },
  { id: 'exodo', nombre: 'Éxodo', abreviatura: 'Éx', testamento: 'AT', numCapitulos: 40, orden: 2 },
  { id: 'levitico', nombre: 'Levítico', abreviatura: 'Lv', testamento: 'AT', numCapitulos: 27, orden: 3 },
  { id: 'numeros', nombre: 'Números', abreviatura: 'Nm', testamento: 'AT', numCapitulos: 36, orden: 4 },
  { id: 'deuteronomio', nombre: 'Deuteronomio', abreviatura: 'Dt', testamento: 'AT', numCapitulos: 34, orden: 5 },
  { id: 'josue', nombre: 'Josué', abreviatura: 'Jos', testamento: 'AT', numCapitulos: 24, orden: 6 },
  { id: 'jueces', nombre: 'Jueces', abreviatura: 'Jue', testamento: 'AT', numCapitulos: 21, orden: 7 },
  { id: 'rut', nombre: 'Rut', abreviatura: 'Rut', testamento: 'AT', numCapitulos: 4, orden: 8 },
  { id: '1-samuel', nombre: '1 Samuel', abreviatura: '1 S', testamento: 'AT', numCapitulos: 31, orden: 9 },
  { id: '2-samuel', nombre: '2 Samuel', abreviatura: '2 S', testamento: 'AT', numCapitulos: 24, orden: 10 },
  { id: '1-reyes', nombre: '1 Reyes', abreviatura: '1 R', testamento: 'AT', numCapitulos: 22, orden: 11 },
  { id: '2-reyes', nombre: '2 Reyes', abreviatura: '2 R', testamento: 'AT', numCapitulos: 25, orden: 12 },
  { id: '1-cronicas', nombre: '1 Crónicas', abreviatura: '1 Cr', testamento: 'AT', numCapitulos: 29, orden: 13 },
  { id: '2-cronicas', nombre: '2 Crónicas', abreviatura: '2 Cr', testamento: 'AT', numCapitulos: 36, orden: 14 },
  { id: 'esdras', nombre: 'Esdras', abreviatura: 'Ed', testamento: 'AT', numCapitulos: 10, orden: 15 },
  { id: 'nehemias', nombre: 'Nehemías', abreviatura: 'Ne', testamento: 'AT', numCapitulos: 13, orden: 16 },
  { id: 'ester', nombre: 'Ester', abreviatura: 'Es', testamento: 'AT', numCapitulos: 10, orden: 17 },
  { id: 'job', nombre: 'Job', abreviatura: 'Job', testamento: 'AT', numCapitulos: 42, orden: 18 },
  { id: 'salmo', nombre: 'Salmos', abreviatura: 'Sal', testamento: 'AT', numCapitulos: 150, orden: 19 },
  { id: 'proverbios', nombre: 'Proverbios', abreviatura: 'Pr', testamento: 'AT', numCapitulos: 31, orden: 20 },
  { id: 'eclesiates', nombre: 'Eclesiastés', abreviatura: 'Ec', testamento: 'AT', numCapitulos: 12, orden: 21 },
  { id: 'cantares', nombre: 'Cantares', abreviatura: 'Ct', testamento: 'AT', numCapitulos: 8, orden: 22 },
  { id: 'isaias', nombre: 'Isaías', abreviatura: 'Is', testamento: 'AT', numCapitulos: 66, orden: 23 },
  { id: 'jeremias', nombre: 'Jeremías', abreviatura: 'Jr', testamento: 'AT', numCapitulos: 52, orden: 24 },
  { id: 'lamentaciones', nombre: 'Lamentaciones', abreviatura: 'Lam', testamento: 'AT', numCapitulos: 5, orden: 25 },
  { id: 'ezequiel', nombre: 'Ezequiel', abreviatura: 'Eze', testamento: 'AT', numCapitulos: 48, orden: 26 },
  { id: 'daniel', nombre: 'Daniel', abreviatura: 'Dan', testamento: 'AT', numCapitulos: 12, orden: 27 },
  { id: 'oseas', nombre: 'Oseas', abreviatura: 'Os', testamento: 'AT', numCapitulos: 14, orden: 28 },
  { id: 'joel', nombre: 'Joel', abreviatura: 'Jl', testamento: 'AT', numCapitulos: 3, orden: 29 },
  { id: 'amos', nombre: 'Amós', abreviatura: 'Am', testamento: 'AT', numCapitulos: 9, orden: 30 },
  { id: 'abdias', nombre: 'Abdías', abreviatura: 'Abd', testamento: 'AT', numCapitulos: 1, orden: 31 },
  { id: 'jonas', nombre: 'Jonás', abreviatura: 'Jon', testamento: 'AT', numCapitulos: 4, orden: 32 },
  { id: 'miqueas', nombre: 'Miqueas', abreviatura: 'Mi', testamento: 'AT', numCapitulos: 7, orden: 33 },
  { id: 'nahum', nombre: 'Nahúm', abreviatura: 'Nah', testamento: 'AT', numCapitulos: 3, orden: 34 },
  { id: 'habacuc', nombre: 'Habacuc', abreviatura: 'Hab', testamento: 'AT', numCapitulos: 3, orden: 35 },
  { id: 'sofonia', nombre: 'Sofonías', abreviatura: 'Sof', testamento: 'AT', numCapitulos: 3, orden: 36 },
  { id: 'hageo', nombre: 'Hageo', abreviatura: 'Hag', testamento: 'AT', numCapitulos: 2, orden: 37 },
  { id: 'zacarias', nombre: 'Zacarías', abreviatura: 'Zac', testamento: 'AT', numCapitulos: 14, orden: 38 },
  { id: 'malaquias', nombre: 'Malaquías', abreviatura: 'Mal', testamento: 'AT', numCapitulos: 4, orden: 39 },
  { id: 'mateo', nombre: 'Mateo', abreviatura: 'Mt', testamento: 'NT', numCapitulos: 28, orden: 40 },
  { id: 'marc', nombre: 'Marcos', abreviatura: 'Mc', testamento: 'NT', numCapitulos: 16, orden: 41 },
  { id: 'lucas', nombre: 'Lucas', abreviatura: 'Lc', testamento: 'NT', numCapitulos: 24, orden: 42 },
  { id: 'juan', nombre: 'Juan', abreviatura: 'Jn', testamento: 'NT', numCapitulos: 21, orden: 43 },
  { id: 'hechos', nombre: 'Hechos', abreviatura: 'Hch', testamento: 'NT', numCapitulos: 28, orden: 44 },
  { id: 'romanos', nombre: 'Romanos', abreviatura: 'Ro', testamento: 'NT', numCapitulos: 16, orden: 45 },
  { id: '1-corintios', nombre: '1 Corintios', abreviatura: '1 Co', testamento: 'NT', numCapitulos: 16, orden: 46 },
  { id: '2-corintios', nombre: '2 Corintios', abreviatura: '2 Co', testamento: 'NT', numCapitulos: 13, orden: 47 },
  { id: 'galatas', nombre: 'Gálatas', abreviatura: 'Ga', testamento: 'NT', numCapitulos: 6, orden: 48 },
  { id: 'efesios', nombre: 'Efesios', abreviatura: 'Ef', testamento: 'NT', numCapitulos: 6, orden: 49 },
  { id: 'filipenses', nombre: 'Filipenses', abreviatura: 'Fil', testamento: 'NT', numCapitulos: 4, orden: 50 },
  { id: 'colosenses', nombre: 'Colosenses', abreviatura: 'Col', testamento: 'NT', numCapitulos: 4, orden: 51 },
  { id: '1-tesalonicenses', nombre: '1 Tesalonicenses', abreviatura: '1 Ts', testamento: 'NT', numCapitulos: 5, orden: 52 },
  { id: '2-tesalonicenses', nombre: '2 Tesalonicenses', abreviatura: '2 Ts', testamento: 'NT', numCapitulos: 3, orden: 53 },
  { id: '1-timoteo', nombre: '1 Timoteo', abreviatura: '1 Tm', testamento: 'NT', numCapitulos: 6, orden: 54 },
  { id: '2-timoteo', nombre: '2 Timoteo', abreviatura: '2 Tm', testamento: 'NT', numCapitulos: 4, orden: 55 },
  { id: 'tito', nombre: 'Tito', abreviatura: 'Tit', testamento: 'NT', numCapitulos: 3, orden: 56 },
  { id: 'filemon', nombre: 'Filemón', abreviatura: 'Fm', testamento: 'NT', numCapitulos: 1, orden: 57 },
  { id: 'hebreos', nombre: 'Hebreos', abreviatura: 'Heb', testamento: 'NT', numCapitulos: 13, orden: 58 },
  { id: 'santiago', nombre: 'Santiago', abreviatura: 'Stg', testamento: 'NT', numCapitulos: 5, orden: 59 },
  { id: '1-pedro', nombre: '1 Pedro', abreviatura: '1 P', testamento: 'NT', numCapitulos: 5, orden: 60 },
  { id: '2-pedro', nombre: '2 Pedro', abreviatura: '2 P', testamento: 'NT', numCapitulos: 3, orden: 61 },
  { id: '1-juan', nombre: '1 Juan', abreviatura: '1 Jn', testamento: 'NT', numCapitulos: 5, orden: 62 },
  { id: '2-juan', nombre: '2 Juan', abreviatura: '2 Jn', testamento: 'NT', numCapitulos: 1, orden: 63 },
  { id: '3-juan', nombre: '3 Juan', abreviatura: '3 Jn', testamento: 'NT', numCapitulos: 1, orden: 64 },
  { id: 'judas', nombre: 'Judas', abreviatura: 'Jud', testamento: 'NT', numCapitulos: 1, orden: 65 },
  { id: 'apocalipsis', nombre: 'Apocalipsis', abreviatura: 'Ap', testamento: 'NT', numCapitulos: 22, orden: 66 },
];

export type LibroId = (typeof LIBROS_BIBLIA)[number]['id'];

/** Referencia canónica, INDEPENDIENTE de la versión bíblica. */
export interface VerseReference {
  libroId: LibroId;
  capitulo: number;
  versiculo?: number; // ausente → referencia al capítulo completo
  rangoVersiculos?: [inicial: number, final: number]; // opcional, para rangos
}

/** Versículo concreto en una versión concreta. */
export interface Verse {
  id: string; // `${versionId}:${libroId}_${capitulo}_${versiculo}` → "rvr1960:juan_3_16"
  versionId: string; // "rvr1960"
  libroId: LibroId;
  capitulo: number;
  versiculo: number;
  texto: string; // 100% español
  parrafoId?: string; // agrupa versículos contiguos en párrafos (modo párrafo)
  referenciasCruzadas: VerseReference[];
  metadatos?: {
    temas?: string[]; // etiquetas editoriales, opcionales
    palabras: number; // conteo de palabras (layout / métricas)
  };
}
