/**
 * Animaciones (§F.1).
 * - El swipe entre páginas usa la animación nativa de react-native-pager-view
 *   (NO añadir Animated al scroll: es la causa #1 de jank).
 * - Al entrar en foco una página: fade opacity 0→1 + translateY 14→0 del bloque de texto.
 * - Si preferencias.animaciones === false: todo se renderiza estático.
 */
export const SPRINGS = {
  hoja: { damping: 24, stiffness: 140, mass: 0.9 }, // entrada de HojaInferior / modales
  presion: { damping: 28, stiffness: 300 }, // botones del rail (escala 1 → 0.92)
  entrada: { damping: 20, stiffness: 110 }, // contenido de página
} as const;

export const DURACIONES = {
  fadePagina: 240,
  textoPagina: 280,
} as const;
