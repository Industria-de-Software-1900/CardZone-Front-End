import type { HttpClient } from "../core/http/HttpClient";
import { ObtenerCatalogosPublicacion } from "../features/publicar/application/ObtenerCatalogosPublicacion";
import { SubirFotoPublicacion } from "../features/publicar/application/SubirFotoPublicacion";
import { ExpoCamara } from "../features/publicar/infrastructure/camara/ExpoCamara";
import { HttpCatalogoPublicacionRepository } from "../features/publicar/infrastructure/HttpCatalogoPublicacionRepository";
import { HttpFotoPublicacionRepository } from "../features/publicar/infrastructure/HttpFotoPublicacionRepository";
import type { DependenciasPublicar } from "../features/publicar/presentation/DependenciasPublicar";

/**
 * Raíz de composición (IoC) para el módulo de publicación.
 */
export function crearDependenciasPublicar(
  http: HttpClient,
): DependenciasPublicar {
  const catalogoRepository = new HttpCatalogoPublicacionRepository(http);
  const fotoRepository = new HttpFotoPublicacionRepository(http);

  return {
    obtenerCatalogos: new ObtenerCatalogosPublicacion(catalogoRepository),
    subirFoto: new SubirFotoPublicacion(fotoRepository),
    camara: new ExpoCamara(),
  };
}
