import type { Result } from "../../../core/result/Result";
import type { PublicacionParaEditar } from "../domain/entities/PublicacionParaEditar";
import type { PublicarFallo } from "../domain/errors/PublicarFallo";
import type { PublicacionRepository } from "../domain/repositories/PublicacionRepository";

/** Carga un anuncio propio como borrador para editarlo con los 3 pasos. */
export class ObtenerPublicacionParaEditar {
  constructor(private readonly repository: PublicacionRepository) {}

  ejecutar(id: string): Promise<Result<PublicacionParaEditar, PublicarFallo>> {
    return this.repository.obtenerParaEditar(id);
  }
}
