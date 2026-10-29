/**
 * Generadores de identificadores.
 * - crearId(prefixo) → "nota_1730000000000"
 */
export function crearId(prefixo: string): string {
  return `${prefixo}_${Date.now()}`;
}

/** Id único para notas (múltiples por versículo). */
export function crearIdNota(): string {
  return crearId('nota');
}
