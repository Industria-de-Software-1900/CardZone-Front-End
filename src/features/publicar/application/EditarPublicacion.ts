import { fail, type Result } from "../../../core/result/Result";
import type { BorradorPublicacion } from "../domain/entities/BorradorPublicacion";
import type { CatalogosPublicacion } from "../domain/entities/CatalogosPublicacion";
import type { EdicionEnCurso } from "../domain/entities/PublicacionParaEditar";
import type { PublicarFallo } from "../domain/errors/PublicarFallo";
import type { PublicacionRepository } from "../domain/repositories/PublicacionRepository";
import { combinarCatalogos } from "../domain/services/combinarCatalogos";
import {
  construirNuevaPublicacion,
  erroresDeBorrador,
} from "../domain/services/construirNuevaPublicacion";
import type { ObtenerCatalogosPublicacion } from "./ObtenerCatalogosPublicacion";

/**
 * Caso de uso de «Guardar cambios»: igual que publicar (valida los 3 pasos y resuelve
 * el catálogo), pero conserva la categoría original del anuncio y hace el PUT.
 */
export class EditarPublicacion {
  constructor(
    private readonly repository: PublicacionRepository,
    private readonly obtenerCatalogos: ObtenerCatalogosPublicacion,
    private readonly catalogosRespaldo: CatalogosPublicacion,
  ) {}

  async ejecutar(
    edicion: EdicionEnCurso,
    borrador: BorradorPublicacion,
  ): Promise<Result<void, PublicarFallo>> {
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

    return this.repository.editar(edicion.id, {
      ...publicacion.value,
      categoriaId: edicion.categoriaId,
    });
  }
}
