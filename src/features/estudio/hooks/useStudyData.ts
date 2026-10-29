/**
 * useStudyData — carga StudyData | null para una referencia (F2).
 * Estados: cargando | listo (con datos) | listo (sin datos → fallback UI).
 */
import { useEffect, useState } from 'react';

import type { VerseReference } from '@/domain/tipos/biblia';
import type { StudyData } from '@/domain/tipos/estudio';
import { getRepository } from '@/data/repository';

export interface EstadoEstudio {
  cargando: boolean;
  datos: StudyData | null;
}

export function useStudyData(referencia: VerseReference | null): EstadoEstudio {
  const [estado, setEstado] = useState<EstadoEstudio>({ cargando: false, datos: null });

  useEffect(() => {
    if (!referencia) {
      setEstado({ cargando: false, datos: null });
      return;
    }
    let activo = true;
    setEstado({ cargando: true, datos: null });
    getRepository()
      .getEstudio(referencia)
      .then((datos) => {
        if (activo) setEstado({ cargando: false, datos });
      })
      .catch(() => {
        if (activo) setEstado({ cargando: false, datos: null });
      });
    return () => {
      activo = false;
    };
  }, [referencia]);

  return estado;
}
