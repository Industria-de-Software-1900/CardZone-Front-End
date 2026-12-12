import type { Result } from "../../../../core/result/Result";
import type { NuevaPublicacion } from "../entities/NuevaPublicacion";
import type { PublicacionParaEditar } from "../entities/PublicacionParaEditar";
import type { PublicarFallo } from "../errors/PublicarFallo";

/** Puerto para crear y editar publicaciones en el backend (DIP). */
export interface PublicacionRepository {
  crear(
    publicacion: NuevaPublicacion,
  ): Promise<Result<{ id: string }, PublicarFallo>>;
  /** Carga un anuncio propio y lo deja listo para los 3 pasos. */
  obtenerParaEditar(
    id: string,
  ): Promise<Result<PublicacionParaEditar, PublicarFallo>>;
  editar(
    id: string,
    publicacion: NuevaPublicacion,
  ): Promise<Result<void, PublicarFallo>>;
}
