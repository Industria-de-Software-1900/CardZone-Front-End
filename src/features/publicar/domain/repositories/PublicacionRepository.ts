import type { Result } from "../../../../core/result/Result";
import type { NuevaPublicacion } from "../entities/NuevaPublicacion";
import type { PublicarFallo } from "../errors/PublicarFallo";

/** Puerto para crear publicaciones en el backend (DIP). */
export interface PublicacionRepository {
  crear(
    publicacion: NuevaPublicacion,
  ): Promise<Result<{ id: string }, PublicarFallo>>;
}
