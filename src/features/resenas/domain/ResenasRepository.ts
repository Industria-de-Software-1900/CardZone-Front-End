import type { Pagina } from "../../../core/paginacion/Pagina";
import type { Result } from "../../../core/result/Result";
import type { Resena, ResenaFallo } from "./Resena";

export interface ResenasRepository {
  calificar(
    pedidoId: string,
    estrellas: number,
    comentario: string,
  ): Promise<Result<void, ResenaFallo>>;
  listar(
    usuarioId: string,
    pagina: number,
  ): Promise<Result<Pagina<Resena>, ResenaFallo>>;
}
