import type { HttpClient } from "../core/http/HttpClient";
import {
  ActualizarPreferenciasNotificacion,
  ContarNoLeidas,
  LeerTodasNotificaciones,
  ListarNotificaciones,
  MarcarNotificacionLeida,
  ObtenerPreferenciasNotificacion,
} from "../features/notificaciones/application/CasosNotificaciones";
import { HttpNotificacionesRepository } from "../features/notificaciones/infrastructure/HttpNotificacionesRepository";
import type { DependenciasNotificaciones } from "../features/notificaciones/presentation/DependenciasNotificaciones";

/** Raíz de composición (IoC) para los avisos de la cuenta. */
export function crearDependenciasNotificaciones(
  http: HttpClient,
): DependenciasNotificaciones {
  const repository = new HttpNotificacionesRepository(http);
  return {
    listar: new ListarNotificaciones(repository),
    contarNoLeidas: new ContarNoLeidas(repository),
    marcarLeida: new MarcarNotificacionLeida(repository),
    leerTodas: new LeerTodasNotificaciones(repository),
    obtenerPreferencias: new ObtenerPreferenciasNotificacion(repository),
    actualizarPreferencias: new ActualizarPreferenciasNotificacion(repository),
  };
}
