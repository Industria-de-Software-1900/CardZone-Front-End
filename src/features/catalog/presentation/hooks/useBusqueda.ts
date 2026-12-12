import { useCallback } from "react";
import { usePaginado } from "../../../../core/paginacion/usePaginado";
import type { BuscarPublicaciones } from "../../application/ConsultasPublicaciones";
import {
  filtrosDesdeParametros,
  parametrosDesdeFiltros,
  type FiltrosBusqueda,
  type ParametrosBusqueda,
} from "../../domain/entities/FiltrosBusqueda";

/**
 * Resultados de búsqueda paginados (scroll infinito). Cada cambio real de filtros
 * reinicia en la página 1 y descarta respuestas de búsquedas anteriores.
 */
export function useBusqueda(
  buscar: BuscarPublicaciones,
  filtros: FiltrosBusqueda,
) {
  // Clave estable: no se repite la búsqueda si los filtros no cambiaron de verdad.
  const clave = JSON.stringify(parametrosDesdeFiltros(filtros));
  const cargar = useCallback(
    (pagina: number) =>
      buscar.ejecutar(
        filtrosDesdeParametros(JSON.parse(clave) as ParametrosBusqueda),
        pagina,
      ),
    [buscar, clave],
  );
  return usePaginado(clave, cargar);
}
