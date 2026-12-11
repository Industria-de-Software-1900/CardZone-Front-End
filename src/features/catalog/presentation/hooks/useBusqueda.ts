import { useCallback, useEffect, useRef, useState } from "react";
import type { BuscarPublicaciones } from "../../application/ConsultasPublicaciones";
import {
  filtrosDesdeParametros,
  parametrosDesdeFiltros,
  type FiltrosBusqueda,
  type ParametrosBusqueda,
} from "../../domain/entities/FiltrosBusqueda";
import {
  hayMasPaginas,
  type Pagina,
  type TarjetaPublicacion,
} from "../../domain/entities/Publicacion";
import type { ConsultaFallo } from "../../domain/repositories/PublicacionesRepository";

interface Estado {
  /** Filtros (serializados) a los que pertenecen estos resultados. */
  clave: string;
  items: TarjetaPublicacion[];
  ultimaPagina: Pagina<TarjetaPublicacion> | null;
  cargandoMas: boolean;
  error: ConsultaFallo | null;
}

/**
 * Resultados paginados (scroll infinito). Cada cambio de filtros reinicia en la página 1
 * y descarta respuestas de búsquedas anteriores.
 */
export function useBusqueda(
  buscar: BuscarPublicaciones,
  filtros: FiltrosBusqueda,
) {
  // Clave estable: no se repite la búsqueda si los filtros no cambiaron de verdad.
  const clave = JSON.stringify(parametrosDesdeFiltros(filtros));
  const [estado, setEstado] = useState<Estado | null>(null);
  const [version, setVersion] = useState(0);
  const solicitud = useRef(0);

  // Página 1.
  useEffect(() => {
    const id = ++solicitud.current;
    const f = filtrosDesdeParametros(JSON.parse(clave) as ParametrosBusqueda);
    void buscar.ejecutar(f, 1).then((r) => {
      if (id !== solicitud.current) return;
      setEstado({
        clave,
        items: r.ok ? r.value.items : [],
        ultimaPagina: r.ok ? r.value : null,
        cargandoMas: false,
        error: r.ok ? null : r.error,
      });
    });
  }, [buscar, clave, version]);

  const actual = estado?.clave === clave ? estado : null;
  const hayMas = actual?.ultimaPagina
    ? hayMasPaginas(actual.ultimaPagina)
    : false;

  const siguientePagina = useCallback(() => {
    if (!actual?.ultimaPagina || actual.cargandoMas) return;
    const id = solicitud.current;
    setEstado({ ...actual, cargandoMas: true, error: null });
    void buscar.ejecutar(filtros, actual.ultimaPagina.pagina + 1).then((r) => {
      if (id !== solicitud.current) return;
      setEstado((prev) =>
        prev?.clave !== clave
          ? prev
          : r.ok
            ? {
                ...prev,
                items: [...prev.items, ...r.value.items],
                ultimaPagina: r.value,
                cargandoMas: false,
              }
            : { ...prev, cargandoMas: false, error: r.error },
      );
    });
  }, [actual, buscar, clave, filtros]);

  const cargarMas = useCallback(() => {
    if (actual && !actual.error && hayMas) siguientePagina();
  }, [actual, hayMas, siguientePagina]);

  const reintentar = useCallback(() => {
    if (actual?.items.length) {
      siguientePagina();
    } else {
      setEstado(null);
      setVersion((v) => v + 1);
    }
  }, [actual, siguientePagina]);

  return {
    items: actual?.items ?? [],
    total: actual?.ultimaPagina?.total ?? 0,
    cargando: actual === null,
    cargandoMas: actual?.cargandoMas ?? false,
    error: actual?.error ?? null,
    hayMas,
    cargarMas,
    reintentar,
  };
}
