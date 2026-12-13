import type { Result } from "../../../../core/result/Result";
import type { UsuarioBloqueado } from "../entities/Bloqueo";
import type { MensajesFallo } from "../errors/MensajesFallo";

/** Puerto de los bloqueos entre usuarios (HU-07.3). */
export interface BloqueosRepository {
  listar(): Promise<Result<UsuarioBloqueado[], MensajesFallo>>;
  /** Repetirlo no falla. */
  bloquear(usuarioId: string): Promise<Result<true, MensajesFallo>>;
  /** Si no estaba bloqueado, no falla. */
  desbloquear(usuarioId: string): Promise<Result<true, MensajesFallo>>;
}
