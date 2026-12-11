import { fail, type Result } from "../../../core/result/Result";
import type { BorradorPublicacion } from "../domain/entities/BorradorPublicacion";
import type { CatalogosPublicacion } from "../domain/entities/CatalogosPublicacion";
import type { PublicarFallo } from "../domain/errors/PublicarFallo";
import type { PublicacionRepository } from "../domain/repositories/PublicacionRepository";
import { combinarCatalogos } from "../domain/services/combinarCatalogos";
import {
  construirNuevaPublicacion,
  erroresDeBorrador,
} from "../domain/services/construirNuevaPublicacion";
import type { ObtenerCatalogosPublicacion } from "./ObtenerCatalogosPublicacion";

/**
 * Caso de uso del botón «Publicar»: valida los tres pasos, resuelve los ids contra el
 * catálogo del servidor y envía la publicación. Los errores indican a qué paso pertenecen.
 */
export class PublicarArticulo {
  constructor(
    private readonly repository: PublicacionRepository,
    private readonly obtenerCatalogos: ObtenerCatalogosPublicacion,
    private readonly catalogosRespaldo: CatalogosPublicacion,
  ) {}

  async ejecutar(
    borrador: BorradorPublicacion,
  ): Promise<Result<{ id: string }, PublicarFallo>> {
    const errores = erroresDeBorrador(borrador);
    if (errores.length > 0) return fail({ tipo: "validacion", errores });

    const catalogos = await this.obtenerCatalogos.ejecutar();
    if (!catalogos.ok) {
      return fail(
        catalogos.error === "red"
          ? { tipo: "red" }
          : {
              tipo: "servidor",
              mensaje: "No se pudo cargar el catálogo. Intente de nuevo.",
            },
      );
    }

    const publicacion = construirNuevaPublicacion(
      borrador,
      combinarCatalogos(catalogos.value, this.catalogosRespaldo),
    );
    if (!publicacion.ok) return publicacion;

    return this.repository.crear(publicacion.value);
  }
}
