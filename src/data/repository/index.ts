/**
 * getRepository() — singleton con lazy init.
 * Único punto de acceso de la app al contenido bíblico.
 *
 * Futuro: `new CompositeRepository([DescargaRepository, LocalRepository])` —
 * el repository de descarga intenta primero el archivo en disco y cae al embebido.
 */
import type { BibleRepository } from '@/domain/tipos/repository';
import { LocalRepository } from './LocalRepository';

let instancia: BibleRepository | null = null;

export function getRepository(): BibleRepository {
  if (!instancia) {
    instancia = new LocalRepository();
  }
  return instancia;
}
