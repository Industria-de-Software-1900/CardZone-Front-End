import type { Result } from "../../../core/result/Result";
import type { CatalogosPublicacion } from "../domain/entities/CatalogosPublicacion";
import type {
  CatalogosFallo,
  CatalogoPublicacionRepository,
} from "../domain/repositories/CatalogoPublicacionRepository";

/**
 * Caso de uso para obtener los catálogos de publicación (SRP).
 */
export class ObtenerCatalogosPublicacion {
  constructor(private readonly repository: CatalogoPublicacionRepository) {}

  async ejecutar(): Promise<Result<CatalogosPublicacion, CatalogosFallo>> {
    return this.repository.obtenerCatalogos();
  }
}
