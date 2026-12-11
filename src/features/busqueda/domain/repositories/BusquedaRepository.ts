import type { Result } from "../../../../core/result/Result";
import type { PaginaResultados } from "../entities/ResultadoBusqueda";
import type { FiltrosBusqueda } from "../entities/FiltrosBusqueda";
import type { BusquedaFallo } from "../errors/BusquedaFallo";

/** Puerto de acceso a la búsqueda de publicaciones (DIP). */
export interface BusquedaRepository {
  buscar(
    filtros: FiltrosBusqueda,
  ): Promise<Result<PaginaResultados, BusquedaFallo>>;
}
