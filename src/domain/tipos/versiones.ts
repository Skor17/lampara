/**
 * Tipos de dominio — Versiones bíblicas.
 */

export interface BibleVersion {
  id: string; // "rvr1960" | "nvt" | "nvi"
  nombre: string; // "Reina-Valera 1960"
  abreviatura: string; // "RVR1960"
  esPublico: boolean; // true → dominio público, descargable sin licencia
  disponibleEnApp: boolean; // false → prototipo no la ofrece (NVT/NVI)
  descargada: boolean; // estado local (se persiste)
  tamanoKB?: number;
  urlDescarga?: string;
  checksumSHA256?: string; // verificación de integridad de descargas
  notaLicencia?: string; // texto mostrado en UI: "Requiere licencia…"
}

export type ResultDescarga =
  | { ok: true }
  | { ok: false; motivo: 'sin-rede' | 'checksum-invalido' | 'no-disponible' | 'error-generico' };
