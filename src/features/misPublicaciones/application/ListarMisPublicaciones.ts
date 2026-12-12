import type { Result } from "../../../core/result/Result";
import type {
  FiltroEstado,
  PaginaMisPublicaciones,
} from "../domain/entities/MiPublicacion";
import type { MisPublicacionesFallo } from "../domain/errors/MisPublicacionesFallo";
import type { MisPublicacionesRepository } from "../domain/repositories/MisPublicacionesRepository";
import { estadoDeFiltro } from "../domain/services/estadoPublicacion";

/** Máximo que acepta el backend por página (`TamanoPagina`). */
export const TAMANO_PAGINA = 20;

export class ListarMisPublicaciones {
  constructor(private readonly repository: MisPublicacionesRepository) {}

  ejecutar(
    filtro: FiltroEstado,
    pagina: number,
  ): Promise<Result<PaginaMisPublicaciones, MisPublicacionesFallo>> {
    return this.repository.listar({
      estado: estadoDeFiltro(filtro),
      pagina,
      tamanoPagina: TAMANO_PAGINA,
    });
  }
}
