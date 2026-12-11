import type { Result } from "../../../core/result/Result";
import type { CatalogosBusqueda } from "../domain/entities/CatalogosBusqueda";
import type { BusquedaFallo } from "../domain/errors/BusquedaFallo";
import type { CatalogoBusquedaRepository } from "../domain/repositories/CatalogoBusquedaRepository";

/** Caso de uso: trae las opciones del panel de filtros (categorías, juegos, consolas, condiciones y ciudades). */
export class ObtenerCatalogosBusqueda {
  constructor(private readonly repository: CatalogoBusquedaRepository) {}

  ejecutar(): Promise<Result<CatalogosBusqueda, BusquedaFallo>> {
    return this.repository.obtener();
  }
}
