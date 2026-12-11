import type { Result } from "../../../../core/result/Result";
import type { CatalogosBusqueda } from "../entities/CatalogosBusqueda";
import type { BusquedaFallo } from "../errors/BusquedaFallo";

/** Puerto de acceso a los catálogos del panel de filtros (DIP). */
export interface CatalogoBusquedaRepository {
  obtener(): Promise<Result<CatalogosBusqueda, BusquedaFallo>>;
}
