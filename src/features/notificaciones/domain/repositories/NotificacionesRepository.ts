import type { Result } from "../../../../core/result/Result";
import type {
  PaginaNotificaciones,
  PreferenciaNotificacion,
} from "../entities/Notificacion";
import type { NotificacionesFallo } from "../errors/NotificacionesFallo";

/** Puerto de los avisos de la cuenta (DIP). */
export interface NotificacionesRepository {
  listar(
    pagina: number,
    tamanoPagina: number,
  ): Promise<Result<PaginaNotificaciones, NotificacionesFallo>>;
  contarNoLeidas(): Promise<Result<number, NotificacionesFallo>>;
  marcarLeida(id: string): Promise<Result<void, NotificacionesFallo>>;
  leerTodas(): Promise<Result<void, NotificacionesFallo>>;
  preferencias(): Promise<
    Result<PreferenciaNotificacion[], NotificacionesFallo>
  >;
  actualizarPreferencias(
    cambios: PreferenciaNotificacion[],
  ): Promise<Result<PreferenciaNotificacion[], NotificacionesFallo>>;
}
