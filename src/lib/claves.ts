import { LIBROS_BIBLIA, type LibroId, type VerseReference } from '@/domain/tipos/biblia';

/**
 * Claves canónicas de versículo.
 * Formato: `${libroId}_${capitulo}_${versiculo}` → "juan_3_16"
 *
 * `claveDeVersiculo` es la ÚNICA función que construye claves canónicas;
 * `parsearClave` es su inversa.
 */

export function claveDeVersiculo(ref: VerseReference): string {
  const v = ref.versiculo ?? ref.rangoVersiculos?.[0] ?? 0;
  return `${ref.libroId}_${ref.capitulo}_${v}`;
}

export function parsearClave(clave: string): VerseReference {
  const partes = clave.split('_');
  const [libroId, capStr, verStr] = partes;
  const libro = LIBROS_BIBLIA.find((l) => l.id === libroId);
  if (!libro) {
    throw new Error(`Clave canónica inválida: libro desconocido "${libroId}" en "${clave}"`);
  }
  const capitulo = Number.parseInt(capStr ?? '0', 10);
  const versiculo = Number.parseInt(verStr ?? '0', 10);
  const ref: VerseReference = { libroId: libro.id as LibroId, capitulo };
  if (!Number.isNaN(versiculo) && versiculo > 0) {
    ref.versiculo = versiculo;
  }
  return ref;
}

/** Clave de versión (página del feed en modo párrafo): `${versionId}:${parrafoId}`. */
export function claveDeParrafoFeed(versionId: string, parrafoId: string): string {
  return `${versionId}:${parrafoId}`;
}
