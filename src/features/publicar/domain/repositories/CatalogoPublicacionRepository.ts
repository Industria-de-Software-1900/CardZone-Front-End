import type { Result } from "../../../../core/result/Result";
import type { CatalogosPublicacion } from "../entities/CatalogosPublicacion";

export type CatalogosFallo = "red" | "servidor";

/**
 * Puerto de acceso a los catálogos requeridos para publicar un artículo (DIP).
 */
export interface CatalogoPublicacionRepository {
  obtenerCatalogos(): Promise<Result<CatalogosPublicacion, CatalogosFallo>>;
}
