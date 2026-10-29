import type { BibleVersion } from '../tipos/versiones';

/**
 * Metadatos de versiones bíblicas.
 * Viven SIEMPRE aquí; useVersionsStore solo guarda el estado de descarga.
 *
 * Decisión D8: NVT/NVI no se empaquetan (licencia de Vida / NAVPRESS-Bíblica).
 */
export const VERSIONES_META: readonly BibleVersion[] = [
  {
    id: 'rvr1960',
    nombre: 'Reina-Valera 1960',
    abreviatura: 'RVR1960',
    esPublico: true,
    disponibleEnApp: true,
    descargada: true,
  },
  {
    id: 'nvt',
    nombre: 'Nueva Versión de la Traducción',
    abreviatura: 'NVT',
    esPublico: false,
    disponibleEnApp: false,
    descargada: false,
    notaLicencia: 'Requiere licencia de la sociedad Vida',
  },
  {
    id: 'nvi',
    nombre: 'Nueva Versión Internacional',
    abreviatura: 'NVI',
    esPublico: false,
    disponibleEnApp: false,
    descargada: false,
    notaLicencia: 'Requiere licencia de NAVPRESS-Bíblica',
  },
];

/** Id de la versión embebida en el prototipo (dataset bible-sample.json). */
export const VERSION_EMBEBIDA = 'rvr1960' as const;
