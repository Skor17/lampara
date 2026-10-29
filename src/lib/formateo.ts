import { LIBROS_BIBLIA } from '@/domain/tipos/biblia';
import type { VerseReference } from '@/domain/tipos/biblia';

/**
 * Formato de referencias bíblicas para la UI (español).
 *
 * - formatearReferencia({libroId:'juan', capitulo:3, versiculo:16}) → "Juan 3:16"
 * - formatearReferencia({libroId:'salmo', capitulo:23}) → "Salmo 23"
 * - formatearReferencia(..., rango [1,4]) → "Salmo 23:1–4"
 */
export function formatearReferencia(ref: VerseReference): string {
  const libro = LIBROS_BIBLIA.find((l) => l.id === ref.libroId);
  const nombre = libro ? nombrePlural(ref.libroId, libro.nombre) : ref.libroId;
  if (ref.rangoVersiculos) {
    return `${nombre} ${ref.capitulo}:${ref.rangoVersiculos[0]}–${ref.rangoVersiculos[1]}`;
  }
  if (ref.versiculo) {
    return `${nombre} ${ref.capitulo}:${ref.versiculo}`;
  }
  return `${nombre} ${ref.capitulo}`;
}

/** "Salmos" → "Salmo" cuando la referencia es singular. */
function nombrePlural(libroId: string, nombre: string): string {
  if (libroId === 'salmo') {
    return 'Salmo';
  }
  return nombre;
}

/**
 * Fecha corta en español: "12 jun 2026".
 * Se usa para agregadoEn/actualizadoEn en la Biblioteca.
 */
export function formatearFecha(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}
