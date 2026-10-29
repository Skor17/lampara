/**
 * Claves de almacenamiento y metadatos de la app.
 * Regla: todo lo que se persiste en AsyncStorage usa estas claves (prefijo "@lampara:").
 */
export const STORAGE_KEYS = {
  LECTURA: '@lampara:lectura',
  BIBLIOTECA: '@lampara:biblioteca',
  AJUSTES: '@lampara:ajustes',
  VERSIONES: '@lampara:versiones',
} as const;

export const APP_INFO = {
  nombre: 'Lámpara',
  nombreCompleto: 'Lámpara — tu biblia, versículo a versículo',
  version: '1.0.0',
  tagline: 'Lámpara a mis pies es tu palabra (Salmo 119:105)',
  pieTarjeta: 'LÁMPARA',
} as const;
