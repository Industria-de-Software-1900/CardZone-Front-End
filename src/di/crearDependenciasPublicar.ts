import type { HttpClient } from "../core/http/HttpClient";
import { EditarPublicacion } from "../features/publicar/application/EditarPublicacion";
import { ObtenerPublicacionParaEditar } from "../features/publicar/application/ObtenerPublicacionParaEditar";
import { ObtenerCatalogosPublicacion } from "../features/publicar/application/ObtenerCatalogosPublicacion";
import { PublicarArticulo } from "../features/publicar/application/PublicarArticulo";
import { SubirFotoPublicacion } from "../features/publicar/application/SubirFotoPublicacion";
import { CATALOGOS_PUBLICACION_RESPALDO } from "../features/publicar/infrastructure/catalogosRespaldo";
import { ExpoCamara } from "../features/publicar/infrastructure/camara/ExpoCamara";
import { HttpCatalogoPublicacionRepository } from "../features/publicar/infrastructure/HttpCatalogoPublicacionRepository";
import { HttpFotoPublicacionRepository } from "../features/publicar/infrastructure/HttpFotoPublicacionRepository";
import { HttpPublicacionRepository } from "../features/publicar/infrastructure/HttpPublicacionRepository";
import type { DependenciasPublicar } from "../features/publicar/presentation/DependenciasPublicar";

/**
 * Raíz de composición (IoC) para el módulo de publicación.
 */
export function crearDependenciasPublicar(
  http: HttpClient,
): DependenciasPublicar {
  const catalogoRepository = new HttpCatalogoPublicacionRepository(http);
  const fotoRepository = new HttpFotoPublicacionRepository(http);

  const publicacionRepository = new HttpPublicacionRepository(http);
  const obtenerCatalogos = new ObtenerCatalogosPublicacion(catalogoRepository);

  return {
    obtenerCatalogos,
    subirFoto: new SubirFotoPublicacion(fotoRepository),
    publicarArticulo: new PublicarArticulo(
      publicacionRepository,
      obtenerCatalogos,
      CATALOGOS_PUBLICACION_RESPALDO,
    ),
    obtenerParaEditar: new ObtenerPublicacionParaEditar(publicacionRepository),
    editarPublicacion: new EditarPublicacion(
      publicacionRepository,
      obtenerCatalogos,
      CATALOGOS_PUBLICACION_RESPALDO,
    ),
    camara: new ExpoCamara(),
  };
}
