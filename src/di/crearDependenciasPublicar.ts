import type { HttpClient } from "../core/http/HttpClient";
import { ObtenerCatalogosPublicacion } from "../features/publicar/application/ObtenerCatalogosPublicacion";
import { HttpCatalogoPublicacionRepository } from "../features/publicar/infrastructure/HttpCatalogoPublicacionRepository";
import type { DependenciasPublicar } from "../features/publicar/presentation/DependenciasPublicar";

/**
 * Raíz de composición (IoC) para el módulo de publicación.
 */
export function crearDependenciasPublicar(
  http: HttpClient,
): DependenciasPublicar {
  const catalogoRepository = new HttpCatalogoPublicacionRepository(http);

  return {
    obtenerCatalogos: new ObtenerCatalogosPublicacion(catalogoRepository),
  };
}
