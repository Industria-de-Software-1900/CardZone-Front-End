import type { Result } from "../../../../core/result/Result";
import type {
  EstadoPublicacion,
  PaginaMisPublicaciones,
} from "../entities/MiPublicacion";
import type { MisPublicacionesFallo } from "../errors/MisPublicacionesFallo";

export interface ConsultaMisPublicaciones {
  /** Sin estado = todas. */
  estado?: EstadoPublicacion;
  pagina: number;
  tamanoPagina: number;
}

/** Puerto de las publicaciones del vendedor autenticado (DIP). */
export interface MisPublicacionesRepository {
  listar(
    consulta: ConsultaMisPublicaciones,
  ): Promise<Result<PaginaMisPublicaciones, MisPublicacionesFallo>>;
  pausar(id: string): Promise<Result<void, MisPublicacionesFallo>>;
  reactivar(id: string): Promise<Result<void, MisPublicacionesFallo>>;
  eliminar(id: string): Promise<Result<void, MisPublicacionesFallo>>;
}
